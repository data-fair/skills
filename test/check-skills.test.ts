import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { checkSkills, RESERVED_NAMES, RESERVED_PREFIXES, SKILL_LIMITS } from '../scripts/check-skills.ts'

const exec = promisify(execFile)
const fixture = (name: string) => join(import.meta.dirname, 'fixtures', name)
const script = join(import.meta.dirname, '..', 'scripts', 'check-skills.ts')

const errorsOf = async (root: string, dir = 'foo') => {
  const results = await checkSkills(root)
  const result = results.find(r => r.dir === dir)
  assert.ok(result, `no result for ${dir}`)
  return result.errors
}

/** a copy of the valid fixture whose skill is renamed to <name>, with optional edits */
const withSkill = async (name: string, edit: (dir: string) => Promise<void>, run: (root: string) => Promise<void>) => {
  const root = await mkdtemp(join(tmpdir(), 'check-skills-'))
  try {
    await cp(join(fixture('valid'), 'package.json'), join(root, 'package.json'))
    const dir = join(root, 'skills', name)
    await cp(join(fixture('valid'), 'skills/foo'), dir, { recursive: true })
    await writeFile(join(dir, 'SKILL.md'), `---\nname: "${name}"\ndescription: "A skill used as a test fixture."\n---\n\n# Foo\n\nSee [a](references/a.md).\n`)
    await writeFile(join(dir, 'package.json'), JSON.stringify({ name: `@data-fair/skill-${name}`, version: '1.0.0', files: ['SKILL.md', 'references', 'examples'] }))
    await edit(dir)
    await run(root)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
}

const expectError = async (name: string, substring: string, dir = 'foo') => {
  const errors = await errorsOf(fixture(name), dir)
  assert.ok(errors.some(e => e.includes(substring)), `expected an error containing "${substring}", got ${JSON.stringify(errors)}`)
}

test('exports the limits, reserved names and reserved prefixes', () => {
  assert.deepEqual(SKILL_LIMITS, { fileSize: 262144, total: 2097152, files: 100 })
  assert.deepEqual([...RESERVED_NAMES].sort(), ['datafair-workflow', 'portals-config', 'portals-page-config', 'portals-pages', 'portals-portal-config'])
  assert.deepEqual([...RESERVED_PREFIXES].sort(), ['datafair-', 'events-', 'metrics-', 'portals-', 'registry-', 'sd-'])
})

test('valid skill has no error', async () => {
  assert.deepEqual(await errorsOf(fixture('valid')), [])
})

test('name must equal the directory name', () => expectError('name-mismatch', 'name'))
test('reserved names are refused', () => expectError('reserved', 'reserved', 'portals-pages'))
test('description is limited to 1024 characters', () => expectError('long-description', 'description'))
test('metadata.tools must be a string', () => expectError('bad-tools', 'metadata.tools'))
test('metadata.activation must be always or opt-in', () => expectError('bad-activation', 'metadata.activation'))
test('metadata.activation always is valid', async () => assert.deepEqual(await errorsOf(fixture('valid-activation')), []))
test('unsupported extensions are errors', () => expectError('bad-extension', 'x.html'))
test('file names must be plain segments', () => expectError('bad-segment', 'a b.md'))
test('nested SKILL.md is an error', () => expectError('nested-skill', 'nested'))
test('non UTF-8 files are errors', () => expectError('not-utf8', 'UTF-8'))
test('broken links are errors', () => expectError('broken-link', 'missing.md'))
test('links escaping the skill are errors', () => expectError('escaping-link', 'outside'))
test('a link in a reference resolves from the skill root', () => expectError('broken-link', 'references/b.md: link a.md points to a missing file (a.md)'))
test('a reference linking references/a.md resolves', async () => {
  assert.deepEqual(await errorsOf(fixture('root-relative-link')), [])
})

for (const name of ['datafair-workflow', 'portals-config', 'portals-page-config']) {
  test(`the served API-doc name ${name} is refused`, () => withSkill(name, async () => {}, async root => {
    const errors = await errorsOf(root, name)
    assert.ok(errors.some(e => e.includes(`"${name}" is reserved`)), JSON.stringify(errors))
  }))
}

for (const name of ['datafair-foo', 'sd-login', 'metrics-report', 'events-feed', 'registry-skill', 'portals-gallery']) {
  test(`a name in a platform namespace (${name}) is refused`, () => withSkill(name, async () => {}, async root => {
    const errors = await errorsOf(root, name)
    assert.ok(errors.some(e => e.includes('reserved') && e.includes(`"${name.slice(0, name.indexOf('-') + 1)}"`)), JSON.stringify(errors))
  }))
}

for (const name of ['portal-guide', 'sdk-tools', 'datafairy']) {
  test(`a name outside the platform namespaces (${name}) is accepted`, () => withSkill(name, async () => {}, async root => {
    assert.deepEqual(await errorsOf(root, name), [])
  }))
}

test('evals/ stays out of the package without error', () => withSkill('foo', async dir => {
  await mkdir(join(dir, 'evals'))
  await writeFile(join(dir, 'evals/cases.json'), '[]')
}, async root => {
  assert.deepEqual(await errorsOf(root), [])
}))

test('evals/ listed in files is an error', () => withSkill('foo', async dir => {
  await mkdir(join(dir, 'evals'))
  await writeFile(join(dir, 'evals/cases.json'), '[]')
  await writeFile(join(dir, 'package.json'), JSON.stringify({ name: '@data-fair/skill-foo', version: '1.0.0', files: ['SKILL.md', 'references', 'examples', 'evals'] }))
}, async root => {
  const errors = await errorsOf(root)
  assert.ok(errors.some(e => e.includes('evals')), JSON.stringify(errors))
}))
test('README.md is an error', () => expectError('readme', 'README.md'))
test('package name must match the directory', () => expectError('package-name', 'package.json'))
test('dependencies are refused', () => expectError('dependencies', 'dependencies'))

test('links with an anchor, a scheme or only an anchor are fine', async () => {
  assert.deepEqual(await errorsOf(fixture('anchor-link')), [])
})

test('files larger than the limit are errors', async () => {
  const root = await mkdtemp(join(tmpdir(), 'check-skills-'))
  try {
    await cp(fixture('valid'), root, { recursive: true })
    await writeFile(join(root, 'skills/foo/references/big.txt'), Buffer.alloc(262145, 'a'))
    const errors = await errorsOf(root)
    assert.ok(errors.some(e => e.includes('262144') && e.includes('big.txt')), JSON.stringify(errors))
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('duplicate names are reported on both skills', async () => {
  const results = await checkSkills(fixture('duplicate-names'))
  assert.equal(results.length, 2)
  for (const result of results) assert.ok(result.errors.some(e => e.includes('duplicate')), JSON.stringify(result))
})

test('no skills directory gives no result, and the CLI succeeds', async () => {
  const root = await mkdtemp(join(tmpdir(), 'check-skills-'))
  try {
    assert.deepEqual(await checkSkills(root), [])
    await exec('node', [script, root])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('--only restricts the verdict to one skill', async () => {
  const root = await mkdtemp(join(tmpdir(), 'check-skills-'))
  try {
    await cp(fixture('valid'), root, { recursive: true })
    await cp(join(fixture('name-mismatch'), 'skills/foo'), join(root, 'skills/bad'), { recursive: true })
    await writeFile(join(root, 'skills/bad/package.json'), JSON.stringify({ name: '@data-fair/skill-bad', version: '1.0.0', files: ['SKILL.md', 'references', 'examples'] }))
    await exec('node', [script, root, '--only', 'foo'])
    await assert.rejects(exec('node', [script, root, '--only', 'bad']), (err: any) => err.code === 1 && err.stdout.includes('bar: ') && !err.stdout.includes('foo: '))
    await assert.rejects(exec('node', [script, root]), (err: any) => err.code === 1)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
