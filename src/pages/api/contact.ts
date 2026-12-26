import type { APIRoute } from 'astro';
import {
  getMissingResendEnvVars,
  hasResendConfig,
  sendContactEmail,
  storeSubmissionLocally,
} from '@/server/email/resend';
import { checkRateLimit, contactPayloadSchema } from '@/server/validation';

export const prerender = false;

function jsonResponse(body: Record<string, unknown>, status: number, extraHeaders?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request, clientAddress?: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return clientAddress || 'unknown';
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let rawBody: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
    }
    rawBody = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Silently ignore bots that fill hidden trap field before validation.
  const honey = String(rawBody.honey ?? rawBody._honey ?? '').trim();
  if (honey.length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const ip = getClientIp(request, clientAddress);
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(rateLimit.retryAfterSeconds) },
    );
  }

  const validation = contactPayloadSchema.safeParse(rawBody);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0]?.message ?? 'Invalid input.';
    return jsonResponse({ ok: false, error: firstIssue }, 400);
  }

  const { name, email, message, source } = validation.data;
  const useResend = hasResendConfig();

  if (!useResend) {
    try {
      await storeSubmissionLocally(
        { name, email, message, source },
        { ip, userAgent: request.headers.get('user-agent') ?? '' },
      );

      return jsonResponse(
        {
          ok: true,
          stored: true,
          message:
            'Transmission saved. Email relay is not configured yet, so check submissions/contact-submissions.jsonl.',
        },
        202,
      );
    } catch (error) {
      console.error('Local contact store error:', error);
      return jsonResponse(
        { ok: false, error: 'Unable to save your message right now.' },
        500,
      );
    }
  }

  const missingResendVars = getMissingResendEnvVars();
  if (missingResendVars.length > 0) {
    return jsonResponse(
      {
        ok: false,
        error: `Resend email settings are incomplete: ${missingResendVars.join(', ')}.`,
      },
      500,
    );
  }

  try {
    await sendContactEmail({ name, email, message });
    return jsonResponse({ ok: true, message: 'Message sent successfully.' }, 200);
  } catch (error) {
    console.error('Resend send error:', error);
    const errorMessage =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to send your message right now.';
    return jsonResponse({ ok: false, error: errorMessage }, 500);
  }
};
