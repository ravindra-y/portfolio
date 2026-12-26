import fs from 'node:fs/promises';
import path from 'node:path';
import { Resend } from 'resend';
import {
  buildContactHtmlEmail,
  buildContactPlainText,
  buildContactSubject,
} from './contact-template';

const PLACEHOLDER_VALUES = new Set([
  'your-smtp-username',
  'your-smtp-password',
  'changeme',
  're_xxxxxxxxx',
  'portfolio@yourdomain.com',
]);

export function readRuntimeEnv(key: string): string | undefined {
  const fromProcess = process.env[key];
  if (fromProcess !== undefined && fromProcess !== '') {
    return fromProcess;
  }
  const fromMeta = (import.meta.env as Record<string, string | undefined>)[key];
  return fromMeta;
}

export function isPlaceholderEnvValue(value: unknown): boolean {
  const normalized = String(value ?? '').trim().toLowerCase();
  if (!normalized) return true;
  return PLACEHOLDER_VALUES.has(normalized);
}

export function hasResendConfig(): boolean {
  return !isPlaceholderEnvValue(readRuntimeEnv('RESEND_API_KEY'));
}

export function getMissingResendEnvVars(): string[] {
  return ['MAIL_TO', 'MAIL_FROM'].filter((key) =>
    isPlaceholderEnvValue(readRuntimeEnv(key)),
  );
}

export function getMissingHealthEnvVars(): string[] {
  return ['RESEND_API_KEY', 'MAIL_TO', 'MAIL_FROM'].filter((key) =>
    isPlaceholderEnvValue(readRuntimeEnv(key)),
  );
}

export async function sendContactEmail(input: {
  name: string;
  email: string;
  message: string;
}) {
  const apiKey = readRuntimeEnv('RESEND_API_KEY');
  const to = readRuntimeEnv('MAIL_TO');
  const from = readRuntimeEnv('MAIL_FROM');

  if (!apiKey || !to || !from) {
    throw new Error('Resend email configuration is incomplete.');
  }

  const formattedDate = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const emailData = {
    name: input.name,
    email: input.email,
    message: input.message,
    formattedDate,
  };

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: input.email,
    subject: buildContactSubject(input.name),
    text: buildContactPlainText(emailData),
    html: buildContactHtmlEmail(emailData),
  });

  if (error) {
    throw new Error(error.message || 'Resend API request failed.');
  }

  return data;
}

export async function storeSubmissionLocally(
  input: {
    name: string;
    email: string;
    message: string;
    source: string;
  },
  meta: {
    ip: string;
    userAgent: string;
  },
) {
  const logDir = path.join(process.cwd(), 'submissions');
  const logFile = path.join(logDir, 'contact-submissions.jsonl');

  const record = {
    submittedAt: new Date().toISOString(),
    name: input.name,
    email: input.email,
    message: input.message,
    source: input.source,
    ip: meta.ip,
    userAgent: meta.userAgent,
  };

  await fs.mkdir(logDir, { recursive: true });
  await fs.appendFile(logFile, `${JSON.stringify(record)}\n`, 'utf8');
}
