export const primaryModels = Object.freeze([
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'meta/muse-ember-1.1:free',
])
export const backupModel = 'liquid/lfm-3-1.7b:free'

// No generic router or account default. Only the four explicit free variants.
// The backup secret is resolved only after all three primary attempts fail.
export function* routesFor(env) {
  const key = env.OPENROUTER_API_KEY
  if (!key) return
  for (const model of primaryModels) yield { model, key }
  const backup = env.OPENROUTER_BACKUP_API_KEY?.trim()
  if (backup && backup !== key) yield { model: backupModel, key: backup }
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
