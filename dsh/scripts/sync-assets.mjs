import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const packageRoot = fileURLToPath(new URL('../', import.meta.url))

// Deliberately accepts the repository's flat, plain-scalar frontmatter subset.
// Fail closed if its format changes instead of silently shipping broken assets.
export function extractSkill(source) {
  const match = source.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
  if (!match) throw new Error('Generic SKILL.md must start with a complete frontmatter block')
  const metadata = {}
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^(name|description|whenToUse): (\S.*)$/.exec(line)
    if (!field || Object.hasOwn(metadata, field[1])) throw new Error('Unsupported or duplicate skill frontmatter field')
    if (/^["'[{>|&*!]/.test(field[2])) throw new Error('Use unquoted plain scalar skill metadata')
    metadata[field[1]] = field[2]
  }
  if (metadata.name !== 'project-starter' || !metadata.description || !metadata.whenToUse) {
    throw new Error('Expected project-starter name, description and whenToUse')
  }
  const body = match[2].replace(/^\s*\r?\n/, '')
  if (!body.includes('完整读取本文件同目录下的 PROJECT_STARTER.md')) {
    throw new Error('Generic skill must retain the same-directory PROJECT_STARTER.md pointer')
  }
  return { metadata, body }
}

export async function syncAssets(root = packageRoot) {
  const specification = resolve(root, '../PROJECT_STARTER.md')
  const source = await readFile(resolve(root, '../skills/project-starter/SKILL.md'), 'utf8')
  const { metadata, body } = extractSkill(source)
  // Validate every input before modifying generated resources.
  const spec = await readFile(specification, 'utf8')
  if (!spec.startsWith('# 通用项目启动与开发规范') || !spec.includes('## 附录 A：安装说明')) {
    throw new Error('Root PROJECT_STARTER.md is missing or incomplete')
  }
  await readFile(resolve(root, '../LICENSE'), 'utf8')
  const destination = resolve(root, 'assets/project-starter')
  await mkdir(destination, { recursive: true })
  await copyFile(specification, resolve(destination, 'PROJECT_STARTER.md'))
  await writeFile(resolve(destination, 'SKILL.md'), body, 'utf8')
  await writeFile(resolve(destination, 'metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8')
  await copyFile(resolve(root, '../LICENSE'), resolve(root, 'LICENSE'))
  return destination
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`Synchronized canonical specification, skill body, metadata and license: ${await syncAssets()}`)
}
