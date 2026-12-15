// Read only per-key budget settings. Discard account identifiers and the key label.
export async function inspectBudget(key, request = fetch) {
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
    if (!Number.isFinite(data.limit) || data.limit <= 0 || data.limit > 1 || data.limit_reset !== null)
      return { error: 'Create a dedicated key with a USD 1 limit or less and no reset.' }
    if (!Number.isFinite(data.limit_remaining) || data.limit_remaining <= 0)
      return { error: 'No remaining key budget could be verified.' }
    return { limit: data.limit, remaining: data.limit_remaining }
  } catch {
    return { error: 'Could not verify the limit. Check your connection and OpenRouter key settings.' }
  }
}
