import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { BUNDLED_SKILL_RANK } from '@deepseek-ai/dsh-skill'

// Generated from the canonical generic skill by scripts/sync-assets.mjs.
const metadata = JSON.parse(await readFile(new URL('./assets/project-starter/metadata.json', import.meta.url), 'utf8'))
const SKILL_URL = new URL('./assets/project-starter/SKILL.md', import.meta.url)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(new URL('./assets/project-starter/', import.meta.url)),
}
const INVOCATION = { modelInvocable: true, userInvocable: true }
const PROVIDER_NAME = 'project-starter'
const candidate = {
  name: metadata.name,
  description: metadata.description,
  whenToUse: metadata.whenToUse,
  invocation: INVOCATION,
  provider: PROVIDER_NAME,
  source: 'bundled',
  resourceBase: RESOURCE_BASE,
  rank: BUNDLED_SKILL_RANK,
  locator: SKILL_URL,
}
const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([candidate]),
  async get() {
    return {
      name: candidate.name,
      description: candidate.description,
      whenToUse: candidate.whenToUse,
      invocation: candidate.invocation,
      provider: candidate.provider,
      source: candidate.source,
      resourceBase: RESOURCE_BASE,
      content: await readFile(SKILL_URL, 'utf8'),
    }
  },
}

export const name = 'project-starter-skill'
export const inject = ['skills']

export function apply(ctx) {
  // registerProvider owns a Cordis lifecycle effect, as in the shipped badge provider.
  ctx.skills.registerProvider(() => provider)
}
