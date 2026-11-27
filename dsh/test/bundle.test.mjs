import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire, registerHooks } from 'node:module'
import { readFile, writeFile, mkdir, mkdtemp, rm, access } from 'node:fs/promises'
import { resolve, join, dirname } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { packageRoot, extractSkill, syncAssets } from '../scripts/sync-assets.mjs'

const localRequire = createRequire(import.meta.url)
let installedRequire = localRequire
if (process.env.DSH_INSTALL_DIR) {
  installedRequire = createRequire(pathToFileURL(join(process.env.DSH_INSTALL_DIR, 'package.json')))
  const installed = installedRequire('./package.json')
  assert.equal(installed.name, '@deepseek-ai/dsh')
  assert.equal(installed.version, '0.2.2-rc.5')
  // Resolve before installing the hook, avoiding require.resolve recursion through it.
  const skillURL = pathToFileURL(installedRequire.resolve('@deepseek-ai/dsh-skill')).href
  // Test-only resolution bridge: no symlinks or dependencies written into the profile.
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === '@deepseek-ai/dsh-skill') {
        return { url: skillURL, shortCircuit: true }
      }
      return nextResolve(specifier, context)
    },
  })
}
const read = relative => readFile(new URL(relative, import.meta.url), 'utf8')
const bundle = await import('../index.js')
const { BUNDLED_SKILL_RANK } = await import('@deepseek-ai/dsh-skill')
const pkg = JSON.parse(await read('../package.json'))
const generic = extractSkill(await read('../../skills/project-starter/SKILL.md'))
function registeredProvider() {
  let provider
  let count = 0
  bundle.apply({ skills: { registerProvider(factory) { count++; provider = factory({ signal: new AbortController().signal, invalidate() {} }) } } })
  assert.equal(count, 1)
  return provider
}

test('manifest pins inspected DSH API, has no installation hooks and exports resources', async () => {
  assert.equal(pkg.name, 'dsh-project-starter')
  assert.equal(pkg.version, '1.0.0')
  assert.equal(pkg.engines.dsh, '0.2.2-rc.5')
  assert.equal(pkg.peerDependencies['@deepseek-ai/dsh-skill'], '0.2.2-rc.5')
  assert.equal(pkg.peerDependencies['@deepseek-ai/cordis'], '4.1.0')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.scripts.prepack, 'node ./scripts/sync-assets.mjs')
  for (const hook of ['preinstall', 'install', 'postinstall', 'prepare']) assert.equal(pkg.scripts[hook], undefined)
  for (const target of [pkg.main, pkg.icon, pkg.exports['./icon'], pkg.dsh.bundle.patch]) await access(resolve(packageRoot, target))
})

test('YAML patch only inserts this provider, not a market or profile override', async () => {
  const { load } = installedRequire('js-yaml')
  assert.deepEqual(load(await read('../cordis.patch.yml')), [{ insert: [{ id: 'chaserabbit-project-starter-skill', name: pkg.name, config: {} }] }])
})

test('provider follows the shipped badge contract and invocation policy', async () => {
  assert.equal(bundle.name, 'project-starter-skill')
  assert.deepEqual(bundle.inject, ['skills'])
  const provider = registeredProvider()
  assert.equal(provider.name, 'project-starter')
  const candidates = await provider.list({ cwd: 'not-the-resource-directory' })
  assert.equal(candidates.length, 1)
  const candidate = candidates[0]
  assert.equal(candidate.name, 'project-starter')
  assert.equal(candidate.description, generic.metadata.description)
  assert.equal(candidate.whenToUse, generic.metadata.whenToUse)
  assert.equal(candidate.rank, BUNDLED_SKILL_RANK)
  assert.equal(candidate.source, 'bundled')
  assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true })
  assert.equal(candidate.resourceBase.kind, 'directory')
  assert.equal(resolve(candidate.resourceBase.path), resolve(packageRoot, 'assets/project-starter'))
  assert.equal(fileURLToPath(candidate.locator), resolve(candidate.resourceBase.path, 'SKILL.md'))
  const definition = await provider.get(candidate)
  for (const field of ['name', 'description', 'whenToUse', 'provider', 'source', 'resourceBase', 'invocation']) assert.deepEqual(definition[field], candidate[field])
  assert.equal(definition.content, generic.body)
  assert.ok(!definition.content.startsWith('---'))
  assert.match(definition.content, /项目创建地址必须由用户明确告知/)
  await access(resolve(definition.resourceBase.path, 'PROJECT_STARTER.md'))
})

test('generated specification, metadata and license have no source drift', async () => {
  assert.deepEqual(await readFile(resolve(packageRoot, 'assets/project-starter/PROJECT_STARTER.md')), await readFile(resolve(packageRoot, '../PROJECT_STARTER.md')))
  assert.deepEqual(JSON.parse(await read('../assets/project-starter/metadata.json')), generic.metadata)
  assert.equal(await read('../LICENSE'), await read('../../LICENSE'))
})

test('localized descriptions disclose limitations and have valid package exports', async () => {
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  for (const language of ['en', 'zh']) {
    const locale = JSON.parse(await read(`../locale/${language}.json`))
    assert.ok(locale.meta.title.length > 0)
    assert.match(locale.meta.description, /project-starter/)
    assert.match(locale.meta.description, /0\.2\.2-rc\.5/)
    assert.equal(locale.meta.detail, undefined, 'Intentionally fall back to packaged README')
  }
})

test('icon has self-contained 36px geometry within size limits', async () => {
  const icon = await read('../icon.svg')
  assert.ok(Buffer.byteLength(icon) <= 256 * 1024)
  assert.match(icon, /width="36" height="36" viewBox="0 0 36 36"/)
  assert.ok(!/<(?:script|image|style|foreignObject|text)\b|\bon\w+=|(?:href|url)\s*[=(]/i.test(icon))
})

test('frontmatter extraction preserves the body and rejects broken or ambiguous sources', () => {
  const body = '完整读取本文件同目录下的 PROJECT_STARTER.md，继续。\r\n'
  const source = `---\r\nname: project-starter\r\ndescription: 测试描述\r\nwhenToUse: 测试触发\r\n---\r\n\r\n${body}`
  assert.equal(extractSkill(source).body, body)
  for (const bad of [source.replace('name: project-starter', 'name: other'), source.replace('---\r\n\r\n', ''), source.replace('同目录下', '其他目录'), source.replace('description: 测试描述', 'description: 测试描述\r\ndescription: 重复'), source.replace('description: 测试描述', 'description: >')]) {
    assert.throws(() => extractSkill(bad))
  }
})

test('relocated provider uses only packaged assets and rereads its body on every get', async () => {
  const fixture = await mkdtemp(resolve(packageRoot, 'test/.fixture-'))
  try {
    const resources = join(fixture, 'assets/project-starter')
    await mkdir(resources, { recursive: true })
    await writeFile(join(fixture, 'index.js'), await read('../index.js'))
    await writeFile(join(resources, 'metadata.json'), JSON.stringify(generic.metadata))
    await writeFile(join(resources, 'SKILL.md'), 'first body')
    await writeFile(join(resources, 'PROJECT_STARTER.md'), 'packaged specification')
    const relocated = await import(pathToFileURL(join(fixture, 'index.js')).href)
    let provider
    relocated.apply({ skills: { registerProvider(factory) { provider = factory({}) } } })
    const [candidate] = await provider.list()
    assert.equal(resolve(candidate.resourceBase.path), resources)
    assert.equal((await provider.get(candidate)).content, 'first body')
    await writeFile(join(resources, 'SKILL.md'), 'updated body')
    assert.equal((await provider.get(candidate)).content, 'updated body')
  } finally {
    assert.equal(dirname(fixture), resolve(packageRoot, 'test'))
    await rm(fixture, { recursive: true })
  }
})

test('sync overwrites stale assets from canonical inputs and fails closed on broken skill', async () => {
  const fixture = await mkdtemp(resolve(packageRoot, 'test/.fixture-'))
  try {
    const root = join(fixture, 'dsh')
    await mkdir(join(fixture, 'skills/project-starter'), { recursive: true })
    const specification = '# 通用项目启动与开发规范\r\n\r\n## 附录 A：安装说明\r\n'
    await writeFile(join(fixture, 'PROJECT_STARTER.md'), specification)
    await writeFile(join(fixture, 'skills/project-starter/SKILL.md'), await read('../../skills/project-starter/SKILL.md'))
    await writeFile(join(fixture, 'LICENSE'), 'fixture license\n')
    await syncAssets(root)
    assert.equal(await readFile(join(root, 'assets/project-starter/PROJECT_STARTER.md'), 'utf8'), specification)
    await writeFile(join(root, 'assets/project-starter/SKILL.md'), 'stale')
    await syncAssets(root)
    assert.equal(await readFile(join(root, 'assets/project-starter/SKILL.md'), 'utf8'), generic.body)
    await writeFile(join(fixture, 'skills/project-starter/SKILL.md'), 'broken')
    await assert.rejects(syncAssets(root), /frontmatter/)
    assert.equal(await readFile(join(root, 'assets/project-starter/SKILL.md'), 'utf8'), generic.body)
  } finally {
    assert.equal(dirname(fixture), resolve(packageRoot, 'test'))
    await rm(fixture, { recursive: true })
  }
})
