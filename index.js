import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Bundle entry name; the patch inserts the same id, so both rows stay addressable. */
export const name = 'dsh-code-simplifier'

/** The skill registry is the only Host service this plugin needs. */
export const inject = ['skills']

const SKILL_NAME = 'code-simplifier'
const DESCRIPTION =
  'Use when code changed in the current session should be simplified or cleaned up without changing behavior: reduce nesting and duplication, improve names, then verify with the narrowest relevant command.'
const WHEN_TO_USE =
  '实现完成后、提交前，或代码出现深层嵌套、重复、命名含糊、与项目约定不一致时。'
const INVOCATION = { modelInvocable: true, userInvocable: true }
const SOURCE = 'runtime'
const PROVIDER = 'dsh-code-simplifier'

const directory = new URL('./skills/code-simplifier/', import.meta.url)
const skillFile = fileURLToPath(new URL('SKILL.md', directory))

const summary = {
  name: SKILL_NAME,
  description: DESCRIPTION,
  whenToUse: WHEN_TO_USE,
  invocation: INVOCATION,
  source: SOURCE,
  provider: PROVIDER,
  resourceBase: { kind: 'directory', path: fileURLToPath(directory) },
}

/**
 * Publish the skill through a provider rather than a frozen runtime entry: the
 * catalog entry comes from metadata here, while the body is re-read from
 * SKILL.md on every load, so edits to the file take effect without restarting
 * the Harness.
 */
export function apply(ctx) {
  ctx.effect(
    () =>
      ctx.skills.registerProvider(() => ({
        name: PROVIDER,
        async list() {
          return [{ ...summary, rank: 0, locator: skillFile }]
        },
        async get() {
          return { ...summary, path: skillFile, content: readFileSync(skillFile, 'utf8') }
        },
      })),
    'dsh-code-simplifier: register code-simplifier skill',
  )
}