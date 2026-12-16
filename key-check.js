// Read only per-key budget settings. Discard account identifiers and the key label.
export async function inspectBudget(key, request = fetch, ceiling = 1) {
  try {
    const response = await request('https://openrouter.ai/api/v1/key', {
      headers: { Authorization: 'Bearer ' + key },
      redirect: 'error',
      signal: AbortSignal.timeout(5500),
    })
    if (!response.ok) return { error: 'OpenRouter key check failed (HTTP ' + response.status + ').' }
    const { data } = await response.json()
    if (data.is_management_key || data.is_provisioning_key)
      return { error: 'Use a regular API key for this trial.' }
    if (data.limit === null && ceiling === 10) {
      // A key-specific guardrail may be enforced separately from the legacy limit.
      const budgets = Array.isArray(data.budgets) ? data.budgets : []
      const scoped = budgets.filter((b) => b && ['key_limit', 'api_key'].includes(b.scope))
      const valid = scoped.filter(
        (b) =>
          Number.isFinite(b.limit_usd) &&
          b.limit_usd > 0 &&
          b.limit_usd <= ceiling &&
          b.reset_interval === null &&
          b.resets_at === null &&
          Number.isFinite(b.remaining_usd) &&
          b.remaining_usd > 0 &&
          b.remaining_usd <= b.limit_usd
      )
      if (valid.length && !budgets.some((b) => b?.remaining_usd <= 0)) {
        return {
          limit: Math.min(...valid.map((b) => b.limit_usd)),
          remaining: Math.min(...valid.map((b) => b.remaining_usd)),
        }
      }
    }
    if (data.limit === null)
      return {
        error: 'No eligible spending limit verified for this key. Check openrouter.ai/settings/keys.',
      }
    if (!Number.isFinite(data.limit))
      return { error: 'OpenRouter did not return a numeric per-key limit.' }
    if (data.limit <= 0) return { error: 'This key has a zero or negative spending limit.' }
    if (![1, 5, 10].includes(ceiling) || data.limit > ceiling)
      return { error: 'The per-key limit exceeds the USD ' + ceiling + ' ceiling.' }
    if (data.limit_reset !== null)
      return { error: 'No-reset status was not verified. Disable automatic limit resets on the key.' }
    if (!Number.isFinite(data.limit_remaining) || data.limit_remaining <= 0)
      return { error: 'No remaining key budget could be verified.' }
    return { limit: data.limit, remaining: data.limit_remaining }
  } catch {
    return { error: 'Could not verify the limit. Check your connection and OpenRouter key settings.' }
  }
}
