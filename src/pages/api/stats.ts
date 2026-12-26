import type { APIRoute } from 'astro';
import { SITE } from '@/data/site';
import { readRuntimeEnv } from '@/server/email/resend';

export const prerender = false;

const CACHE_TTL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;

interface CachedStats {
  github: unknown | null;
  leetcodeBadges: unknown | null;
  leetcodeStats: unknown | null;
  fetchedAt: string;
  expiresAt: number;
}

let cached: CachedStats | null = null;

async function fetchJsonWithTimeout(
  url: string,
  headers?: HeadersInit,
): Promise<unknown | null> {
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export const GET: APIRoute = async () => {
  const now = Date.now();

  if (cached && now < cached.expiresAt) {
    return new Response(
      JSON.stringify({
        github: cached.github,
        leetcodeBadges: cached.leetcodeBadges,
        leetcodeStats: cached.leetcodeStats,
        fetchedAt: cached.fetchedAt,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
        },
      },
    );
  }

  const githubToken = readRuntimeEnv('GITHUB_TOKEN')?.trim();
  const githubHeaders: HeadersInit = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'ravindra-portfolio-astro',
    ...(githubToken ? { Authorization: `Bearer ${githubToken}` } : {}),
  };

  const [github, leetcodeBadges, leetcodeStats] = await Promise.all([
    fetchJsonWithTimeout(
      `https://api.github.com/users/${SITE.githubUsername}`,
      githubHeaders,
    ),
    fetchJsonWithTimeout(
      `https://alfa-leetcode-api.onrender.com/${SITE.leetcodeUsername}/badges`,
    ),
    fetchJsonWithTimeout(
      `https://leetcode-api-faisalshohag.vercel.app/${SITE.leetcodeUsername}`,
    ),
  ]);

  cached = {
    github: github ?? cached?.github ?? null,
    leetcodeBadges: leetcodeBadges ?? cached?.leetcodeBadges ?? null,
    leetcodeStats: leetcodeStats ?? cached?.leetcodeStats ?? null,
    fetchedAt: new Date(now).toISOString(),
    expiresAt: now + CACHE_TTL_MS,
  };

  return new Response(
    JSON.stringify({
      github: cached.github,
      leetcodeBadges: cached.leetcodeBadges,
      leetcodeStats: cached.leetcodeStats,
      fetchedAt: cached.fetchedAt,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
      },
    },
  );
};
