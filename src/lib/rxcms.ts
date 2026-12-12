// Minimal rxcms client: enquiry forms only (articles and products are local content collections).
// Server-side only — reads process.env at call time so RXCMS_SITE_KEY never reaches the browser or build output.
//   RXCMS_API_BASE  rxcms-server origin (a trailing /, /rxcms or /graphql is stripped)
//   RXCMS_SITE_KEY  site key rxs_live_... with forms:write scope
function apiBase() {
  return (process.env.RXCMS_API_BASE ?? '').trim().replace(/\/+$/, '').replace(/\/graphql$/, '').replace(/\/rxcms$/, '');
}
function siteKey() {
  return (process.env.RXCMS_SITE_KEY ?? '').trim();
}

export type FormResult = { id?: number; ok?: boolean; spam?: boolean };

// submitForm posts an enquiry; the backend applies spam rules and sends the notification email.
export async function submitForm(form: string, body: Record<string, unknown>): Promise<FormResult> {
  if (!apiBase()) throw new Error('[rxcms] RXCMS_API_BASE not set');
  if (!siteKey()) throw new Error('[rxcms] RXCMS_SITE_KEY not set');
  const res = await fetch(`${apiBase()}/api/v1/forms/${encodeURIComponent(form)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${siteKey()}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`[rxcms] form ${res.status} ${text}`);
  }
  return res.json() as Promise<FormResult>;
}
