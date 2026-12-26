import { z } from 'zod';

export const contactPayloadSchema = z.object({
  name: z
    .string({ error: 'All fields are required.' })
    .trim()
    .min(1, 'All fields are required.')
    .max(120, 'Name is too long (maximum 120 characters).'),
  email: z
    .string({ error: 'All fields are required.' })
    .trim()
    .min(1, 'All fields are required.')
    .max(254, 'Invalid email address.')
    .pipe(z.email('Invalid email address.')),
  message: z
    .string({ error: 'All fields are required.' })
    .trim()
    .min(10, 'Message is too short (minimum 10 characters).')
    .max(5000, 'Message is too long (maximum 5000 characters).'),
  source: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default('portfolio-contact-form'),
  honey: z.string().optional(),
  _honey: z.string().optional(),
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const requestLog = new Map<string, number[]>();

function pruneExpiredEntries(now: number) {
  for (const [key, timestamps] of requestLog.entries()) {
    const recent = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (recent.length === 0) {
      requestLog.delete(key);
    } else {
      requestLog.set(key, recent);
    }
  }
}

export function checkRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  if (requestLog.size > 200) {
    pruneExpiredEntries(now);
  }

  const key = ip || 'unknown';
  const existing = (requestLog.get(key) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );

  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000),
    );
    requestLog.set(key, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  requestLog.set(key, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}
