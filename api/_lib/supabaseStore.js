/**
 * Server-only Supabase REST helper for website callbacks and chat analytics logs.
 * Accepts either CALLBACK_SUPABASE_* or SUPABASE_* environment variables.
 */
export function getSupabaseConfig() {
  const url = (process.env.CALLBACK_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const key = (process.env.CALLBACK_SUPABASE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

export async function insertSupabaseRow(table, row, { onConflict, prefer = 'return=minimal', timeoutMs = 4000 } = {}) {
  const config = getSupabaseConfig();
  if (!config) return { configured: false, ok: false };

  const query = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const endpoint = new URL(`/rest/v1/${table}${query}`, config.url);

  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      'Content-Type': 'application/json',
      Prefer: prefer,
    },
    body: JSON.stringify(row),
  });

  return { configured: true, ok: response.ok, status: response.status };
}
