// Contact form handler. Runs on Cloudflare Workers (not prerendered).
//
// 1. Checks the honeypot and the fields.
// 2. Verifies the Turnstile token with Cloudflare.
// 3. Emails the enquiry through Cloudflare Email Service (the EMAIL
//    send_email binding in wrangler.jsonc), with Reply-To set to the sender
//    so Parker's can just hit "reply".
//
// Needs: TURNSTILE_SECRET_KEY secret, CONTACT_TO / CONTACT_FROM vars, and the
// EMAIL binding. See README → "Contact form".

import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const MAX = { name: 200, email: 200, phone: 40, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const reply = (status: number, body: { ok: boolean; error?: string }) =>
    wantsJson
      ? Response.json(body, { status })
      : // Fallback for a plain form post: go back to the form.
        Response.redirect(new URL(body.ok ? '/thank-you' : '/#contact', request.url), 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { ok: false, error: 'Sorry, the form could not be read. Please try again.' });
  }
  const field = (name: keyof typeof MAX) => String(form.get(name) ?? '').trim().slice(0, MAX[name]);

  // Bots fill in the hidden field: pretend it worked and drop it.
  if (String(form.get('website') ?? '') !== '') return reply(200, { ok: true });

  const name = field('name');
  const email = field('email');
  const phone = field('phone');
  const message = field('message');

  if (!name || !message || !EMAIL_RE.test(email)) {
    return reply(400, { ok: false, error: 'Please fill in your name, a valid email address and your message.' });
  }

  // --- Turnstile -----------------------------------------------------------
  const token = String(form.get('cf-turnstile-response') ?? '');
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('TURNSTILE_SECRET_KEY is not set');
    return reply(500, { ok: false, error: 'The form is not set up yet. Please call or email us instead.' });
  }
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: request.headers.get('cf-connecting-ip') ?? clientAddress,
    }),
  });
  const outcome = (await verify.json()) as { success: boolean; 'error-codes'?: string[] };
  if (!outcome.success) {
    console.warn('Turnstile failed', outcome['error-codes']);
    return reply(400, { ok: false, error: 'Sorry, we could not confirm you are not a robot. Please try again.' });
  }

  // --- Send ----------------------------------------------------------------
  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    '',
    message,
    '',
    '—',
    'Sent from the contact form on parkersfd.co.uk',
  ];

  try {
    await env.EMAIL.send({
      to: env.CONTACT_TO,
      from: { email: env.CONTACT_FROM, name: "Parker's website" },
      replyTo: { email, name },
      subject: `Website enquiry from ${name}`,
      text: lines.join('\n'),
      html: emailHtml({ name, email, phone, message }),
    });
  } catch (err) {
    const code = (err as { code?: string }).code;
    console.error('Email send failed', code, err);
    return reply(502, {
      ok: false,
      error: 'Sorry, your message could not be sent just now. Please call or email us instead.',
    });
  }

  return reply(200, { ok: true });
};

// Anything other than POST.
export const ALL: APIRoute = () => new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function emailHtml(f: { name: string; email: string; phone: string; message: string }) {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 16px 6px 0;color:#545555;vertical-align:top"><strong>${label}</strong></td><td style="padding:6px 0">${value}</td></tr>`;
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#252626;line-height:1.6">
<h2 style="margin:0 0 12px;font-family:Georgia,serif">New website enquiry</h2>
<table style="border-collapse:collapse;margin-bottom:16px">
${row('Name', esc(f.name))}
${row('Email', `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>`)}
${f.phone ? row('Phone', `<a href="tel:${esc(f.phone.replace(/\s/g, ''))}">${esc(f.phone)}</a>`) : ''}
</table>
<div style="border-left:4px solid #D1B771;padding:8px 16px;background:#f7f5ef;white-space:pre-wrap">${esc(f.message)}</div>
<p style="color:#8a8a8a;font-size:12px;margin-top:24px">Sent from the contact form on parkersfd.co.uk. Reply to this email to answer ${esc(f.name)} directly.</p>
</body></html>`;
}
