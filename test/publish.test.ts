import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { createServer, type Server } from 'node:http'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const scripts = join(import.meta.dirname, '..', 'scripts')
const publish = join(scripts, 'publish-skill.sh')
const changed = join(scripts, 'changed-skills.sh')

type Recorded = { method?: string, url?: string, headers: Record<string, string | string[] | undefined>, body: string }
let server: Server
let registry = ''
let requests: Recorded[] = []
let status = 200
let answer = 'ok'
const tmpDirs: string[] = []

const makeRoot = async (names: string[], valid = true) => {
  const root = await mkdtemp(join(tmpdir(), 'publish-test-'))
  tmpDirs.push(root)
  await writeFile(join(root, 'package.json'), JSON.stringify({ private: true, workspaces: ['skills/*'] }))
  for (const name of names) {
    const dir = join(root, 'skills', name)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'package.json'), JSON.stringify({ name: `@data-fair/skill-${name}`, version: '1.2.0', description: 'fixture', files: ['SKILL.md'] }))
    await writeFile(join(dir, 'SKILL.md'), `---\nname: "${valid ? name : 'wrong'}"\ndescription: "A demo skill."\n---\n\n# Demo\n`)
  }
  return root
}

const run = async (script: string, args: string[], env: Record<string, string>) => {
  try {
    const r = await exec('bash', [script, ...args], { env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...env } })
    return { code: 0, stdout: r.stdout, stderr: r.stderr }
  } catch (e: any) {
    return { code: e.code as number, stdout: e.stdout as string, stderr: e.stderr as string }
  }
}

before(async () => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = []
    req.on('data', c => chunks.push(c))
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks).toString('latin1') })
      res.statusCode = status
      res.end(answer)
    })
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  registry = `http://127.0.0.1:${(server.address() as any).port}`
})
after(async () => {
  server.closeAllConnections()
  await new Promise(resolve => server.close(resolve))
  await Promise.all(tmpDirs.map(d => rm(d, { recursive: true, force: true })))
})
beforeEach(() => { requests = []; status = 200; answer = 'ok' })

test('uploads the packed skill with the category and the stripped key', async () => {
  const root = await makeRoot(['demo'])
  const r = await run(publish, ['demo', 'main'], { SKILLS_ROOT: root, REGISTRY_URL: registry + '/', REGISTRY_API_KEY: ' key\n' })
  assert.equal(r.code, 0, r.stderr)
  assert.equal(requests.length, 1)
  assert.equal(requests[0].method, 'POST')
  assert.equal(requests[0].url, '/api/v1/artefacts/npm/%40data-fair-skill-demo-main')
  assert.equal(requests[0].headers['x-api-key'], 'key')
  assert.match(requests[0].body, /name="category"\r\n\r\nskill/)
  assert.match(requests[0].body, /filename=/)
  assert.ok(r.stdout.trim().endsWith('@data-fair-skill-demo-main'), r.stdout)
})

test('a rejected upload fails and shows the answer', async () => {
  status = 400
  answer = 'nope'
  const root = await makeRoot(['demo'])
  const r = await run(publish, ['demo', 'main'], { SKILLS_ROOT: root, REGISTRY_URL: registry, REGISTRY_API_KEY: 'key' })
  assert.notEqual(r.code, 0)
  assert.match(r.stdout + r.stderr, /nope/)
})

test('an invalid skill is not uploaded', async () => {
  const root = await makeRoot(['demo'], false)
  const r = await run(publish, ['demo', 'main'], { SKILLS_ROOT: root, REGISTRY_URL: registry, REGISTRY_API_KEY: 'key' })
  assert.notEqual(r.code, 0)
  assert.equal(requests.length, 0)
})

test('a missing registry url or key fails early', async () => {
  const root = await makeRoot(['demo'])
  const noUrl = await run(publish, ['demo', 'main'], { SKILLS_ROOT: root, REGISTRY_API_KEY: 'key' })
  assert.notEqual(noUrl.code, 0)
  assert.match(noUrl.stderr, /REGISTRY_URL/)
  const noKey = await run(publish, ['demo', 'main'], { SKILLS_ROOT: root, REGISTRY_URL: registry, REGISTRY_API_KEY: ' \n' })
  assert.notEqual(noKey.code, 0)
  assert.match(noKey.stderr, /REGISTRY_API_KEY/)
  assert.equal(requests.length, 0)
})

test('--tag prints the name and major version', async () => {
  const root = await makeRoot(['demo', 'dev-viz'])
  const r = await run(publish, ['--tag', 'demo-v1.2.0'], { SKILLS_ROOT: root })
  assert.equal(r.code, 0, r.stderr)
  assert.equal(r.stdout.trim(), 'demo 1')
  const split = await run(publish, ['--tag', 'dev-viz-v1.2.0'], { SKILLS_ROOT: root })
  assert.equal(split.stdout.trim(), 'dev-viz 1')
})

test('--tag refuses a version mismatch', async () => {
  const root = await makeRoot(['demo'])
  const r = await run(publish, ['--tag', 'demo-v1.3.0'], { SKILLS_ROOT: root })
  assert.notEqual(r.code, 0)
  assert.match(r.stderr, /does not match/)
  assert.equal(requests.length, 0)
})

test('--tag refuses an unknown skill', async () => {
  const root = await makeRoot(['demo'])
  const r = await run(publish, ['--tag', 'nothere-v1.0.0'], { SKILLS_ROOT: root })
  assert.notEqual(r.code, 0)
  assert.match(r.stderr, /no skill/)
})

test('changed-skills lists the touched skills that still exist', async () => {
  const root = await makeRoot(['a', 'b'])
  const git = (...args: string[]) => exec('git', args, { cwd: root })
  const env = { SKILLS_ROOT: root }
  await git('init', '-q')
  await git('config', 'user.email', 't@example.com')
  await git('config', 'user.name', 't')
  await git('config', 'commit.gpgsign', 'false')
  await git('add', '-A')
  await git('commit', '-q', '-m', 'init')
  const rev = async () => (await git('rev-parse', 'HEAD')).stdout.trim()
  const first = await rev()

  await writeFile(join(root, 'skills/a/SKILL.md'), 'changed\n')
  await git('commit', '-q', '-am', 'touch a')
  const second = await rev()
  assert.equal((await run(changed, [first, second], env)).stdout, 'a\n')

  assert.equal((await run(changed, ['0'.repeat(40), second], env)).stdout, 'a\nb\n')

  await writeFile(join(root, 'notes.txt'), 'x\n')
  await git('add', '-A')
  await git('commit', '-q', '-m', 'root file')
  assert.equal((await run(changed, [second, await rev()], env)).stdout, '')

  const third = await rev()
  await rm(join(root, 'skills/b'), { recursive: true })
  await git('add', '-A')
  await git('commit', '-q', '-m', 'remove b')
  assert.equal((await run(changed, [third, await rev()], env)).stdout, '')
})
