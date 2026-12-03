// House rules for the skill packages in skills/<name>/.
//
// The authority for the limits and the served-file rules is data-fair/mcp src/registry-skills.ts
// (the MCP server that serves these packages). The frontmatter is split and parsed exactly as it
// does. What the server only ignores with a warning (unsupported extension, odd file name, nested
// SKILL.md, symlink, dotfile, node_modules) is an error here.
//
// evals/ holds a skill's evaluation material: it stays in the skill directory but is never packed
// nor served, so the served-file rules skip it and it must not be listed in "files".
//
// Usage: node scripts/check-skills.ts [root] [--only <name>]
import { execFile } from 'node:child_process'
import { lstat, readdir, readFile } from 'node:fs/promises'
import { join, posix, relative, resolve } from 'node:path'
import { promisify } from 'node:util'
import { parse as parseYaml } from 'yaml'

const exec = promisify(execFile)

export const SKILL_LIMITS = { fileSize: 256 * 1024, total: 2 * 1024 * 1024, files: 100 }
// API-doc skills win a name clash on the MCP server. data-fair serves each platform service's
// API-doc skills as `<serviceId>-<name>` and generates editor skills from the `<serviceId>_` tool
// prefixes (data-fair api/contract/platform-api-docs.ts PlatformServiceId, openapi-mcp
// src/skills.ts editorSkill): the exact names known today, then every platform namespace. The
// portals names are pinned by portals tests/fixtures/agent-surface.json.
export const RESERVED_NAMES = ['datafair-workflow', 'portals-pages', 'portals-config', 'portals-page-config', 'portals-portal-config']
export const RESERVED_PREFIXES = ['datafair-', 'sd-', 'metrics-', 'events-', 'registry-', 'portals-']
const EVALS_DIR = 'evals'

const SERVED_EXTENSIONS = ['.md', '.json', '.yaml', '.yml', '.csv', '.txt']
const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SEGMENT_PATTERN = /^[A-Za-z0-9._-]+$/
const SEMVER_PATTERN = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/
const MAX_NAME = 64
const MAX_DESCRIPTION = 1024

const utf8 = new TextDecoder('utf-8', { fatal: true })

type Entry = { path: string, size: number }
export type SkillResult = { name: string, dir: string, errors: string[] }

const extensionOf = (path: string) => {
  const base = path.slice(path.lastIndexOf('/') + 1)
  const dot = base.lastIndexOf('.')
  return dot > 0 ? base.slice(dot).toLowerCase() : ''
}

// same split and parse as the MCP server
const splitFrontmatter = (source: string): { data: any, body: string } | undefined => {
  const text = source.charCodeAt(0) === 0xfeff ? source.slice(1) : source
  const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (!match) return undefined
  let data: any
  try { data = parseYaml(match[1]) } catch { return undefined }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined
  return { data, body: text.slice(match[0].length) }
}

/** Lists every file without following symlinks; what the server would ignore becomes an error. */
const walk = async (dir: string, errors: string[]): Promise<Entry[]> => {
  const entries: Entry[] = []
  const visit = async (rel: string) => {
    for (const name of (await readdir(join(dir, rel))).sort()) {
      const path = rel ? `${rel}/${name}` : name
      const stats = await lstat(join(dir, path))
      if (stats.isSymbolicLink()) errors.push(`${path}: symbolic links are not allowed`)
      else if (name === 'node_modules') errors.push(`${path}: node_modules is not allowed`)
      else if (name.startsWith('.')) errors.push(`${path}: dotfiles are not allowed`)
      else if (stats.isDirectory()) await visit(path)
      else if (stats.isFile()) entries.push({ path, size: stats.size })
      else errors.push(`${path}: special files are not allowed`)
    }
  }
  await visit('')
  return entries
}

const checkPackageJson = async (dir: string, dirName: string, topDirs: string[], errors: string[]) => {
  let pkg: any
  try { pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8')) } catch (err) {
    errors.push(`package.json: missing or not valid JSON (${(err as Error).message})`)
    return
  }
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) { errors.push('package.json: must be an object'); return }
  const expected = `@data-fair/skill-${dirName}`
  if (pkg.name !== expected) errors.push(`package.json: name must be "${expected}"`)
  if (pkg.private) errors.push('package.json: must not be private')
  if (typeof pkg.version !== 'string' || !SEMVER_PATTERN.test(pkg.version)) errors.push('package.json: version must be a semver string')
  if ('dependencies' in pkg) errors.push('package.json: dependencies are not allowed')
  if (!Array.isArray(pkg.files)) {
    errors.push('package.json: files must list SKILL.md and the skill directories')
  } else {
    for (const wanted of ['SKILL.md', ...topDirs]) {
      if (!pkg.files.includes(wanted)) errors.push(`package.json: files must include "${wanted}"`)
    }
    if (pkg.files.some((f: unknown) => typeof f === 'string' && f.replace(/^\.?\//, '').split('/')[0] === EVALS_DIR)) {
      errors.push(`package.json: files must not include "${EVALS_DIR}" (evaluation material is never packed)`)
    }
  }
}

/** every relative link resolves from the skill root, as the agents' read_skill does */
const checkLinks = (path: string, text: string, served: Set<string>, errors: string[]) => {
  for (const match of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    const target = match[1]
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) continue
    const clean = target.replace(/[#?].*$/, '')
    if (!clean) continue
    const resolved = posix.normalize(clean)
    if (resolved === '..' || resolved.startsWith('../')) errors.push(`${path}: link ${target} points outside the skill`)
    else if (!served.has(resolved.replace(/\/$/, ''))) errors.push(`${path}: link ${target} points to a missing file (${resolved})`)
  }
}

const packedFiles = async (root: string, dirName: string): Promise<string[]> => {
  const { stdout } = await exec('npm', ['pack', '--dry-run', '--json', '--workspace', `skills/${dirName}`], { cwd: root, maxBuffer: 16 * 1024 * 1024 })
  const parsed = JSON.parse(stdout)
  return (Array.isArray(parsed) ? parsed[0] : parsed).files.map((f: { path: string }) => f.path)
}

const checkSkill = async (root: string, dirName: string): Promise<SkillResult> => {
  const dir = join(root, 'skills', dirName)
  const errors: string[] = []
  const result: SkillResult = { name: dirName, dir: dirName, errors }

  const entries = await walk(dir, errors)
  const served: Entry[] = []
  const topDirs = new Set<string>()
  for (const entry of entries) {
    const { path } = entry
    if (path === 'package.json' || path.startsWith(`${EVALS_DIR}/`)) continue
    if (!path.includes('/')) {
      if (path !== 'SKILL.md') errors.push(`${path}: only SKILL.md and package.json are allowed at the skill root`)
      else served.push(entry)
      continue
    }
    topDirs.add(path.slice(0, path.indexOf('/')))
    const segments = path.split('/')
    if (!segments.every(s => SEGMENT_PATTERN.test(s))) errors.push(`${path}: file name outside [A-Za-z0-9._-]`)
    else if (segments[segments.length - 1] === 'SKILL.md') errors.push(`${path}: nested SKILL.md is not allowed`)
    else if (!SERVED_EXTENSIONS.includes(extensionOf(path))) errors.push(`${path}: unsupported file type (allowed: ${SERVED_EXTENSIONS.join(' ')})`)
    else served.push(entry)
  }

  if (served.length > SKILL_LIMITS.files) errors.push(`too many files (${served.length}, max ${SKILL_LIMITS.files})`)
  for (const { path, size } of served) {
    if (size > SKILL_LIMITS.fileSize) errors.push(`${path}: larger than ${SKILL_LIMITS.fileSize} bytes`)
  }
  if (served.reduce((sum, e) => sum + e.size, 0) > SKILL_LIMITS.total) errors.push(`skill is larger than ${SKILL_LIMITS.total} bytes`)

  const texts = new Map<string, string>()
  for (const { path } of served) {
    try { texts.set(path, utf8.decode(await readFile(join(dir, path)))) } catch { errors.push(`${path}: is not valid UTF-8 text`) }
  }

  const skillMd = texts.get('SKILL.md')
  if (skillMd === undefined) {
    if (!served.some(e => e.path === 'SKILL.md')) errors.push('SKILL.md: not found')
  } else {
    const parsed = splitFrontmatter(skillMd)
    if (!parsed) errors.push('SKILL.md: no valid frontmatter')
    else {
      const { name, description, metadata } = parsed.data
      if (typeof name !== 'string' || name.length > MAX_NAME || !NAME_PATTERN.test(name)) errors.push(`SKILL.md: invalid name (lowercase words joined by "-", at most ${MAX_NAME} characters)`)
      else {
        result.name = name
        if (name !== dirName) errors.push(`SKILL.md: name "${name}" must equal the directory name "${dirName}"`)
      }
      if (typeof description !== 'string' || !description.trim() || description.length > MAX_DESCRIPTION) errors.push(`SKILL.md: invalid description (non-empty string, at most ${MAX_DESCRIPTION} characters)`)
      const tools = metadata?.tools
      if (tools !== undefined && (typeof tools !== 'string' || !tools.trim())) errors.push('SKILL.md: metadata.tools must be a non-empty string of space-separated tool names')
      const activation = metadata?.activation
      if (activation !== undefined && activation !== 'always' && activation !== 'opt-in') errors.push('SKILL.md: metadata.activation must be always or opt-in')
    }
  }
  for (const reserved of new Set([dirName, result.name])) {
    const prefix = RESERVED_PREFIXES.find(p => reserved.startsWith(p))
    if (RESERVED_NAMES.includes(reserved)) errors.push(`SKILL.md: name "${reserved}" is reserved (an API-doc skill served by the MCP server)`)
    else if (prefix) errors.push(`SKILL.md: name "${reserved}" starts with "${prefix}", a platform namespace reserved for API-doc and editor skills`)
  }

  const servedPaths = new Set(served.map(e => e.path))
  for (const [path, text] of texts) {
    if (path.endsWith('.md')) checkLinks(path, text, servedPaths, errors)
  }

  await checkPackageJson(dir, dirName, [...topDirs].sort(), errors)

  try {
    const packed = new Set(await packedFiles(root, dirName))
    const expected = new Set(['package.json', ...servedPaths])
    for (const path of [...packed].sort()) {
      if (path.startsWith(`${EVALS_DIR}/`)) errors.push(`${path}: ${EVALS_DIR}/ must never be packed (remove it from "files")`)
      else if (!expected.has(path)) errors.push(`${path}: packed by npm but not a served file`)
    }
    for (const path of [...expected].sort()) if (!packed.has(path)) errors.push(`${path}: served file missing from the npm package (check "files" in package.json)`)
  } catch (err) {
    errors.push(`package.json: npm pack failed (${(err as Error).message.split('\n')[0]})`)
  }
  return result
}

/** Checks every directory of <root>/skills; a missing skills directory gives no result. */
export const checkSkills = async (root: string): Promise<SkillResult[]> => {
  const skillsDir = join(root, 'skills')
  let dirNames: string[]
  try {
    dirNames = (await readdir(skillsDir, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name).sort()
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw err
  }
  const results: SkillResult[] = []
  for (const dirName of dirNames) results.push(await checkSkill(root, dirName))

  const byName = new Map<string, SkillResult[]>()
  for (const result of results) byName.set(result.name, [...(byName.get(result.name) ?? []), result])
  for (const [name, group] of byName) {
    if (group.length < 2) continue
    for (const result of group) {
      const others = group.filter(r => r !== result).map(r => r.dir).join(', ')
      result.errors.push(`SKILL.md: duplicate skill name "${name}" (also in ${others})`)
    }
  }
  return results
}

const main = async () => {
  const args = process.argv.slice(2)
  let only: string | undefined
  let root: string | undefined
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--only') only = args[++i]
    else root = args[i]
  }
  if (args.includes('--only') && !only) { console.error('--only needs a skill name'); process.exit(2) }
  const results = await checkSkills(resolve(root ?? '.'))
  const selected = only ? results.filter(r => r.dir === only || r.name === only) : results
  if (only && !selected.length) { console.error(`${only}: no such skill under ${relative(process.cwd(), resolve(root ?? '.', 'skills')) || 'skills'}`); process.exit(1) }
  let failed = false
  for (const result of selected) {
    for (const error of result.errors) { console.log(`${result.name}: ${error}`); failed = true }
  }
  process.exit(failed ? 1 : 0)
}

if (import.meta.main) await main()
