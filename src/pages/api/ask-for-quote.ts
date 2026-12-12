import type { APIRoute } from 'astro';
import { submitForm } from '../../lib/rxcms';

// Same-origin proxy (same logic as kingnod-v2): forwards enquiries to rxcms /api/v1/forms/contact with the site key.
// The honeypot is checked here; the backend applies spam rules and sends the notification email.
export const prerender = false;

function isValidIP(ip: string) {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) || /^[a-fA-F0-9:]+$/.test(ip);
}

// Only platform-written headers: Vercel overwrites x-real-ip / x-forwarded-for, so visitors cannot spoof them.
function getRealIP(request: Request) {
  for (const header of ['x-real-ip', 'x-forwarded-for', 'cf-connecting-ip']) {
    const value = request.headers.get(header);
    if (!value) continue;
    const ip = value.split(',')[0].trim();
    if (isValidIP(ip)) return ip;
  }
  return undefined;
}

// Fields of the enquiry model; anything else (product model, voltage, quantity…) is appended to the message.
const enquiryModelFields = new Set(['name', 'email', 'company', 'message', 'fromCta', 'mobile']);

function normalizeExtraValue(value: unknown) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'string') return value.trim() || undefined;
  return String(value);
}

function json(success: boolean, message: string, status: number) {
  return new Response(JSON.stringify({ success, message }), { status, headers: { 'Content-Type': 'application/json' } });
}

const SUCCESS = 'Your enquiry has been submitted successfully, we will contact you soon';

export const POST: APIRoute = async ({ request }) => {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json(false, 'Invalid request format', 400);
  }
  if (!data || typeof data !== 'object') return json(false, 'Invalid request format', 400);

  // Honeypot: answer as a normal success without forwarding.
  if (data.phone) return json(true, SUCCESS, 200);

  const { phone: _honeypot, ...fields } = data;
  const entity: Record<string, unknown> = {};
  const extras: string[] = [];
  for (const [key, value] of Object.entries(fields)) {
    if (enquiryModelFields.has(key)) { entity[key] = value; continue; }
    const normalized = normalizeExtraValue(value);
    if (normalized) extras.push(`${key}: ${normalized}`);
  }

  let message = normalizeExtraValue(entity.message) ?? '';
  if (extras.length) message = [message, extras.join('\n')].filter(Boolean).join('\n\n');

  // Required, as on the backend: email and message. The name falls back to the email prefix.
  const email = String(entity.email ?? '').trim();
  const name = String(entity.name ?? '').trim() || email.split('@')[0] || '';
  if (!email || !message.trim()) return json(false, 'Please fill in all required fields', 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(false, 'Please enter a valid email address', 400);

  try {
    await submitForm('contact', {
      name,
      email,
      company: String(entity.company ?? ''),
      mobile: String(entity.mobile ?? ''),
      message,
      fromUrl: request.headers.get('X-Request-URL') || request.headers.get('referer') || '',
      // This endpoint is a proxy: forward the visitor's IP and user agent explicitly.
      fromCta: String(entity.fromCta ?? ''),
      ip: getRealIP(request) || '',
      userAgent: request.headers.get('user-agent') || '',
      attachmentIds: [],
    });
  } catch (error) {
    console.error('[ask-for-quote] submit failed:', error);
    return json(false, 'Submission failed, please try again later', 500);
  }
  // A backend spam verdict is answered like a normal success.
  return json(true, SUCCESS, 200);
};
