export const primaryModels = Object.freeze([
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'meta/muse-ember-1.1:free',
])
export const backupModel = 'liquid/lfm-3-1.7b:free'
export const secondBackupModel = 'google/gemma-4-26b-a4b-it:free'

// No generic router or account default. Only explicit free variants.
// Backup secrets are resolved only after all preceding routes fail.
export function* routesFor(env) {
  const key = env.OPENROUTER_API_KEY
  if (!key) return
  for (const model of primaryModels) yield { model, key }
  const backup = env.OPENROUTER_BACKUP_API_KEY?.trim()
  if (backup && backup !== key) yield { model: backupModel, key: backup }
  const secondBackup = env.OPENROUTER_BACKUP_API_KEY_2?.trim()
  if (secondBackup && secondBackup !== key && secondBackup !== backup)
    yield { model: secondBackupModel, key: secondBackup }
}

export async function tryRoutes(env, signal, data, call) {
  for (const route of routesFor(env)) {
    signal.throwIfAborted()
    if (!route.model.endsWith(':free')) throw Error('Free models only')
    const attempt = AbortSignal.any([signal, AbortSignal.timeout(6000)])
    try {
      const result = await call(route, attempt)
      attempt.throwIfAborted()
      // An ungrounded answer is also a failure. Never forward it to the next model.
      return data.validate(result)
    } catch {
      signal.throwIfAborted()
    }
  }
  throw Error('No valid free response')
}
