import type { APIRoute } from 'astro';
import { getMissingHealthEnvVars } from '@/server/email/resend';

export const prerender = false;

export const GET: APIRoute = async () => {
  const missingEnv = getMissingHealthEnvVars();

  return new Response(
    JSON.stringify({
      ok: missingEnv.length === 0,
      deliveryProvider: 'resend',
      missingEnv,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    },
  );
};
