interface GitHubProfile {
  public_repos?: number;
  followers?: number;
  created_at?: string | null;
}

interface RawLeetCodeBadge {
  id?: string | number;
  displayName?: string;
  icon?: string;
  creationDate?: string;
}

interface RawLeetCodeBadgesPayload {
  activeBadge?: RawLeetCodeBadge | null;
  badges?: RawLeetCodeBadge[];
}

interface NormalizedLeetCodeBadges {
  activeBadge: RawLeetCodeBadge | null;
  badges: RawLeetCodeBadge[];
}

interface LeetCodeStats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number;
  contributionPoint: number;
}

interface StatsApiResponse {
  github?: GitHubProfile | null;
  leetcodeBadges?: RawLeetCodeBadgesPayload | null;
  leetcodeStats?: Record<string, unknown> | null;
  fetchedAt?: string;
}

const GITHUB_USERNAME = 'ravindra-y';
const LEETCODE_USERNAME = 'ravindra-y';

const GH_PROFILE_CACHE_KEY = 'gh-profile-ravindra-y';
const LC_BADGES_CACHE_KEY = 'lc-badges-ravindra-y';
const LC_BADGES_SIGNATURE_KEY = 'lc-badges-signature-ravindra-y';
const LC_STATS_CACHE_KEY = 'lc-stats-ravindra-y';

const STATS_PROXY_URL = '/api/stats';
const GH_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}`;
const LC_BADGES_API_URL = `https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/badges`;
const LC_STATS_API_URL = `https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`;

const LC_BADGES_REFRESH_INTERVAL_MS = 10 * 60 * 1000;
const LC_BADGES_FOCUS_REFRESH_THRESHOLD_MS = 2 * 60 * 1000;
const LC_BADGES_RATE_LIMIT_COOLDOWN_MS = 5 * 60 * 1000;

const BADGE_LOOP_SPEEDS = {
  github: 0.05,
  leetcode: 0.08,
  leetcodeFallback: 0.08,
};

const LC_GENERIC_FALLBACK_BADGES = [
  { name: 'Daily Streak', icon: 'ri-fire-fill', color: 'text-neo-orange' },
  { name: 'Consistency', icon: 'ri-shield-star-fill', color: 'text-neo-blue' },
  { name: 'Problem Solver', icon: 'ri-medal-fill', color: 'text-gray-300' },
];

const badgeLoopState: Record<string, { rafId: number }> = {};
let ghProfileCache: GitHubProfile | null = null;
let lcLastFetchAt = 0;
let lcLastRenderedSignature = '';
let lcRefreshTimerId: ReturnType<typeof setInterval> | null = null;
let lcBadgesRateLimitedUntil = 0;
let proxyDataPromise: Promise<StatsApiResponse | null> | null = null;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fetchStatsProxy(force = false): Promise<StatsApiResponse | null> {
  if (!force && proxyDataPromise) {
    return proxyDataPromise;
  }

  proxyDataPromise = fetch(STATS_PROXY_URL, {
    cache: force ? 'no-store' : 'default',
    headers: { Accept: 'application/json' },
  })
    .then(async (response) => {
      if (!response.ok) return null;
      return (await response.json()) as StatsApiResponse;
    })
    .catch(() => null);

  return proxyDataPromise;
}

function saveGitHubCache(profile: GitHubProfile) {
  try {
    localStorage.setItem(
      GH_PROFILE_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), profile }),
    );
  } catch (e) {
    console.warn('Could not save GitHub cache:', e);
  }
}

function loadGitHubCache(): GitHubProfile | null {
  try {
    const raw = localStorage.getItem(GH_PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { profile?: GitHubProfile };
    return parsed?.profile ?? null;
  } catch (e) {
    console.warn('Could not read GitHub cache:', e);
    return null;
  }
}

function applyGitHubStatsToUI(data: GitHubProfile, isFallback = false) {
  const reposEl = document.getElementById('repos-count');
  const followersEl = document.getElementById('followers-count');
  const createdAtEl = document.getElementById('created-at');

  if (reposEl) reposEl.textContent = String(data?.public_repos ?? 0);
  if (followersEl) followersEl.textContent = String(data?.followers ?? 0);

  if (createdAtEl) {
    if (data?.created_at) {
      const date = new Date(data.created_at);
      createdAtEl.textContent = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
      });
    } else {
      createdAtEl.textContent = 'N/A';
    }
  }

  const contribHeader = document.getElementById('total-contributions');
  const contribGrid = document.getElementById('total-contributions-grid');
  const contribValue = `${(data?.public_repos ?? 0) * 20 + (data?.followers ?? 0) * 5}+`;

  if (contribHeader) {
    contribHeader.textContent = isFallback ? `${contribValue}*` : contribValue;
  }
  if (contribGrid) {
    contribGrid.textContent = contribValue;
  }
}

function startBadgeLoop(containerId: string, speedPxPerMs = 0.04) {
  const container = document.getElementById(containerId);
  if (!container || !container.parentElement) return;

  const viewport = container.parentElement;

  if (badgeLoopState[containerId]?.rafId) {
    cancelAnimationFrame(badgeLoopState[containerId].rafId);
  }

  const rawItems = Array.from(container.children).map((node) => node.outerHTML);
  if (!rawItems.length) return;

  let groupMarkup = rawItems.join('');
  container.innerHTML = `<div class="badge-loop-group">${groupMarkup}</div>`;

  const group = container.firstElementChild as HTMLElement | null;
  let guard = 0;
  while (
    group &&
    group.scrollWidth < viewport.clientWidth * 1.2 &&
    guard < 8
  ) {
    groupMarkup += rawItems.join('');
    group.innerHTML = groupMarkup;
    guard += 1;
  }

  container.classList.add('badge-loop-track');
  container.classList.remove('animate-marquee');
  container.innerHTML = `
    <div class="badge-loop-group">${groupMarkup}</div>
    <div class="badge-loop-group" aria-hidden="true">${groupMarkup}</div>
  `;

  const firstGroup = container.firstElementChild as HTMLElement | null;
  if (!firstGroup) return;

  const loopWidth = firstGroup.scrollWidth;
  if (!loopWidth) return;

  let offset = 0;
  let lastTime = performance.now();
  const isPaused = () =>
    viewport.matches(':hover') || viewport.matches(':focus-within');

  const animate = (now: number) => {
    if (isPaused()) {
      lastTime = now;
      badgeLoopState[containerId].rafId = requestAnimationFrame(animate);
      return;
    }

    const dt = Math.min(now - lastTime, 64);
    lastTime = now;

    offset -= speedPxPerMs * dt;
    if (Math.abs(offset) >= loopWidth) {
      offset = -(((-offset % loopWidth) + loopWidth) % loopWidth);
    }

    container.style.transform = `translateX(${offset}px)`;
    badgeLoopState[containerId].rafId = requestAnimationFrame(animate);
  };

  badgeLoopState[containerId] = { rafId: requestAnimationFrame(animate) };
}

function getGitHubRank(profile: GitHubProfile) {
  const followers = profile?.followers ?? 0;
  const repos = profile?.public_repos ?? 0;

  if (followers >= 20 || repos >= 50) {
    return { title: 'Star Developer', iconClass: 'ri-star-smile-fill' };
  }
  if (repos >= 10) {
    return { title: 'Open Sourcer', iconClass: 'ri-git-repository-fill' };
  }
  return { title: 'Contributor', iconClass: 'ri-medal-line' };
}

function getGitHubAwards(profile: GitHubProfile) {
  const repos = profile?.public_repos ?? 0;
  const followers = profile?.followers ?? 0;
  const awards: Array<{ name: string; icon: string }> = [];

  if (repos >= 10) awards.push({ name: '10+ Repos', icon: 'ri-folder-open-fill' });
  if (repos >= 50) awards.push({ name: '50+ Repos', icon: 'ri-folder-add-fill' });
  if (followers >= 10) awards.push({ name: 'Popular', icon: 'ri-user-heart-fill' });

  if (!awards.length) {
    awards.push({ name: 'Contributor', icon: 'ri-medal-line' });
  }
  return awards;
}

function renderGitHubBadges(profile: GitHubProfile) {
  const activeContainer = document.getElementById('gh-active-badge');
  const historyContainer = document.getElementById('gh-history-badges');

  if (activeContainer) {
    const rank = getGitHubRank(profile);
    activeContainer.innerHTML = `
      <div class="relative w-12 h-12 mb-2 group-hover:scale-110 transition-transform">
        <div class="w-full h-full rounded-full border-2 border-neo-green flex items-center justify-center bg-neo-green/10">
          <i class="${rank.iconClass} text-neo-green text-2xl drop-shadow-[0_0_8px_rgba(51,255,87,0.5)]"></i>
        </div>
      </div>
      <span class="text-[10px] font-mono text-white text-center leading-tight max-w-[90px] truncate" title="${escapeAttr(rank.title)}">${escapeAttr(rank.title)}</span>
    `;
  }

  if (historyContainer) {
    const awards = getGitHubAwards(profile);
    historyContainer.innerHTML = awards
      .map(
        (badge) => `
          <div class="min-w-[70px] flex flex-col items-center group/badge">
            <div class="w-10 h-10 mb-2 relative group-hover/badge:-translate-y-1 transition-transform flex items-center justify-center border-2 border-white/20 rounded-full bg-white/5 shadow-[2px_2px_0_rgba(51,255,87,0.3)] hover:border-neo-green hover:shadow-[4px_4px_0_rgba(51,255,87,1)] cursor-pointer">
              <i class="${badge.icon} text-neo-green text-xl drop-shadow-[2px_2px_0_rgba(0,0,0,1)]"></i>
            </div>
            <span class="text-[9px] font-mono text-gray-300 font-bold text-center w-full truncate px-1" title="${escapeAttr(badge.name)}">${escapeAttr(badge.name)}</span>
          </div>
        `,
      )
      .join('');

    startBadgeLoop('gh-history-badges', BADGE_LOOP_SPEEDS.github);
  }
}

async function fetchGitHubStats() {
  try {
    const proxied = await fetchStatsProxy();
    let data = proxied?.github ?? null;

    if (!data) {
      const response = await fetch(GH_API_URL, {
        headers: { Accept: 'application/vnd.github.v3+json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      data = (await response.json()) as GitHubProfile;
    }

    ghProfileCache = data;
    saveGitHubCache(data);
    applyGitHubStatsToUI(data, false);
  } catch (error) {
    console.error('Error fetching GitHub stats:', error);
    const cached = ghProfileCache ?? loadGitHubCache();
    if (cached) {
      ghProfileCache = cached;
      applyGitHubStatsToUI(cached, true);
    } else {
      applyGitHubStatsToUI({ public_repos: 0, followers: 0, created_at: null }, true);
      const contribElement = document.getElementById('total-contributions');
      if (contribElement) contribElement.textContent = 'Offline';
    }
  }
}

async function fetchGitHubBadges() {
  try {
    let data = ghProfileCache;
    if (!data) {
      const response = await fetch(GH_API_URL);
      if (!response.ok) throw new Error('GH API Error');
      data = (await response.json()) as GitHubProfile;
      ghProfileCache = data;
      saveGitHubCache(data);
    }

    const statusEl = document.getElementById('gh-badges-status');
    const activeContainer = document.getElementById('gh-active-badge');
    const historyContainer = document.getElementById('gh-history-badges');

    if (statusEl) {
      statusEl.textContent = 'Loaded';
      statusEl.classList.remove('animate-pulse', 'text-neo-yellow');
      statusEl.classList.add('text-neo-green');
    }

    if (activeContainer || historyContainer) {
      renderGitHubBadges(data);
    }
  } catch (error) {
    console.error('Error fetching GH badges:', error);
    const statusEl = document.getElementById('gh-badges-status');
    const cached = ghProfileCache ?? loadGitHubCache();

    if (cached) {
      ghProfileCache = cached;
      if (statusEl) {
        statusEl.textContent = 'Cached';
        statusEl.className =
          'text-neo-yellow text-[9px] font-mono uppercase tracking-widest';
      }
      renderGitHubBadges(cached);
    } else if (statusEl) {
      statusEl.textContent = 'Offline';
      statusEl.className =
        'text-neo-yellow text-[9px] font-mono uppercase tracking-widest';
    }
  }
}

async function initGitHubSection() {
  await fetchGitHubStats();
  await fetchGitHubBadges();
}

type BadgeStatusTone = 'online' | 'loading' | 'updated' | 'offline';

function setLeetCodeBadgeStatus(text: string, tone: BadgeStatusTone = 'online') {
  const statusEl = document.getElementById('lc-badges-status');
  if (!statusEl) return;

  statusEl.textContent = text;
  statusEl.className = 'text-[9px] font-mono uppercase tracking-widest';

  if (tone === 'loading') {
    statusEl.classList.add('text-neo-yellow', 'animate-pulse');
    return;
  }
  if (tone === 'updated') {
    statusEl.classList.add('text-neo-yellow');
    return;
  }
  if (tone === 'offline') {
    statusEl.classList.add('text-neo-orange');
    return;
  }
  statusEl.classList.add('text-neo-green');
}

function normalizeLeetCodeBadges(
  payload: RawLeetCodeBadgesPayload | null | undefined,
): NormalizedLeetCodeBadges {
  const sourceBadges = Array.isArray(payload?.badges) ? payload.badges : [];
  const seen = new Set<string>();
  const getBadgeTime = (badge: RawLeetCodeBadge | null | undefined) => {
    const parsed = new Date(badge?.creationDate ?? '').getTime();
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };

  const badges = sourceBadges
    .filter((badge): badge is RawLeetCodeBadge =>
      Boolean(badge && (badge.displayName || badge.icon)),
    )
    .filter((badge) => {
      const key = [badge.id ?? '', badge.displayName ?? '', badge.icon ?? ''].join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => getBadgeTime(b) - getBadgeTime(a));

  const activeCandidate =
    payload?.activeBadge &&
    (payload.activeBadge.displayName || payload.activeBadge.icon)
      ? payload.activeBadge
      : null;
  const newestHistoryBadge = badges[0] ?? null;

  let activeBadge = newestHistoryBadge ?? activeCandidate ?? null;
  if (
    activeCandidate &&
    (!newestHistoryBadge ||
      getBadgeTime(activeCandidate) >= getBadgeTime(newestHistoryBadge))
  ) {
    activeBadge = activeCandidate;
  }

  return { activeBadge, badges };
}

function buildLeetCodeBadgeSignature(payload: NormalizedLeetCodeBadges): string {
  const normalized = normalizeLeetCodeBadges(payload);
  const activeKey = normalized.activeBadge
    ? [
        normalized.activeBadge.id ?? '',
        normalized.activeBadge.displayName ?? '',
        normalized.activeBadge.icon ?? '',
        normalized.activeBadge.creationDate ?? '',
      ].join('|')
    : 'none';

  const historyKey = normalized.badges
    .map((badge) =>
      [
        badge.id ?? '',
        badge.displayName ?? '',
        badge.icon ?? '',
        badge.creationDate ?? '',
      ].join('|'),
    )
    .join('::');

  return `${activeKey}##${historyKey}`;
}

function saveLeetCodeBadgeSignature(signature: string) {
  try {
    localStorage.setItem(LC_BADGES_SIGNATURE_KEY, signature || '');
  } catch (e) {
    console.warn('Could not save LeetCode signature:', e);
  }
}

function loadLeetCodeBadgeSignature(): string {
  try {
    return localStorage.getItem(LC_BADGES_SIGNATURE_KEY) ?? '';
  } catch (e) {
    console.warn('Could not read LeetCode signature:', e);
    return '';
  }
}

function saveLeetCodeBadgeCache(payload: NormalizedLeetCodeBadges) {
  try {
    const normalized = normalizeLeetCodeBadges(payload);
    localStorage.setItem(
      LC_BADGES_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), payload: normalized }),
    );
  } catch (e) {
    console.warn('Could not save LeetCode cache:', e);
  }
}

function loadLeetCodeBadgeCache(): NormalizedLeetCodeBadges | null {
  try {
    const raw = localStorage.getItem(LC_BADGES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { payload?: RawLeetCodeBadgesPayload };
    return parsed?.payload ? normalizeLeetCodeBadges(parsed.payload) : null;
  } catch (e) {
    console.warn('Could not read LeetCode cache:', e);
    return null;
  }
}

function normalizeLeetCodeStats(payload: unknown): LeetCodeStats | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;

  const toInt = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  };

  const normalized: LeetCodeStats = {
    totalSolved: toInt(obj.totalSolved),
    easySolved: toInt(obj.easySolved),
    mediumSolved: toInt(obj.mediumSolved),
    hardSolved: toInt(obj.hardSolved),
    ranking: toInt(obj.ranking),
    contributionPoint: toInt(obj.contributionPoint),
  };

  if (
    !normalized.totalSolved &&
    !normalized.easySolved &&
    !normalized.mediumSolved &&
    !normalized.hardSolved
  ) {
    return null;
  }

  return normalized;
}

function saveLeetCodeStatsCache(payload: LeetCodeStats) {
  try {
    const normalized = normalizeLeetCodeStats(payload);
    if (!normalized) return;
    localStorage.setItem(
      LC_STATS_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), payload: normalized }),
    );
  } catch (e) {
    console.warn('Could not save LeetCode stats cache:', e);
  }
}

function loadLeetCodeStatsCache(): LeetCodeStats | null {
  try {
    const raw = localStorage.getItem(LC_STATS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { payload?: unknown };
    return normalizeLeetCodeStats(parsed?.payload ?? null);
  } catch (e) {
    console.warn('Could not read LeetCode stats cache:', e);
    return null;
  }
}

function getLeetCodeStatsActiveBadge(stats: LeetCodeStats | null) {
  if (!stats) {
    return {
      title: 'Badge data unavailable',
      icon: 'ri-fire-fill',
      color: 'text-neo-orange',
    };
  }
  if (stats.totalSolved >= 500) {
    return { title: 'Elite Solver', icon: 'ri-trophy-fill', color: 'text-neo-yellow' };
  }
  if (stats.totalSolved >= 250) {
    return { title: 'Advanced Solver', icon: 'ri-medal-fill', color: 'text-neo-orange' };
  }
  if (stats.totalSolved >= 100) {
    return { title: 'Century Solver', icon: 'ri-fire-fill', color: 'text-neo-orange' };
  }
  if (stats.totalSolved >= 50) {
    return { title: 'Steady Progress', icon: 'ri-shield-star-fill', color: 'text-neo-blue' };
  }
  return { title: 'Getting Started', icon: 'ri-rocket-fill', color: 'text-gray-300' };
}

function buildLeetCodeStatsHistory(stats: LeetCodeStats | null) {
  if (!stats) return [];

  const badges = [
    { name: `${stats.totalSolved} Solved`, icon: 'ri-fire-fill', color: 'text-neo-orange' },
    { name: `${stats.mediumSolved} Medium`, icon: 'ri-shield-star-fill', color: 'text-neo-blue' },
    { name: `${stats.hardSolved} Hard`, icon: 'ri-trophy-fill', color: 'text-gray-300' },
  ];

  if (stats.ranking > 0) {
    badges.push({
      name: `Rank #${stats.ranking.toLocaleString('en-US')}`,
      icon: 'ri-medal-fill',
      color: 'text-neo-yellow',
    });
  }

  return badges;
}

function renderLeetCodeStatsBadges(stats: LeetCodeStats) {
  const activeContainer = document.getElementById('lc-active-badge');
  const historyContainer = document.getElementById('lc-history-badges');
  const activeBadge = getLeetCodeStatsActiveBadge(stats);

  if (activeContainer) {
    activeContainer.innerHTML = `
      <div class="relative w-12 h-12 mb-2 group-hover:scale-110 transition-transform">
        <div class="w-full h-full rounded-full border-2 border-neo-orange flex items-center justify-center bg-neo-orange/10">
          <i class="${activeBadge.icon} ${activeBadge.color} text-2xl drop-shadow-[0_0_8px_rgba(255,159,28,0.5)]"></i>
        </div>
      </div>
      <span class="text-[10px] font-mono text-white text-center leading-tight max-w-[140px] px-1" title="${escapeAttr(activeBadge.title)}">${escapeAttr(activeBadge.title)}</span>
    `;
  }

  if (historyContainer) {
    const historyBadges = buildLeetCodeStatsHistory(stats);
    historyContainer.innerHTML = historyBadges
      .map(
        (badge) => `
          <div class="min-w-[160px] flex flex-col items-center group/badge px-1">
            <div class="w-10 h-10 mb-2 relative group-hover/badge:-translate-y-1 transition-transform cursor-pointer border-2 border-white/20 hover:border-neo-orange hover:shadow-[4px_4px_0_rgba(255,159,28,1)] rounded-full bg-white/5 flex items-center justify-center">
              <i class="${badge.icon} ${badge.color} text-xl drop-shadow-[2px_2px_0_rgba(0,0,0,1)]"></i>
            </div>
            <span class="text-[11px] font-mono text-gray-300 font-bold text-center w-full whitespace-nowrap" title="${escapeAttr(badge.name)}">${escapeAttr(badge.name)}</span>
          </div>
        `,
      )
      .join('');

    startBadgeLoop('lc-history-badges', BADGE_LOOP_SPEEDS.leetcodeFallback);
  }
}

function buildLeetCodeStatsSignature(stats: LeetCodeStats | null): string {
  if (!stats) return '__lc-stats-none__';
  return [
    stats.totalSolved,
    stats.easySolved,
    stats.mediumSolved,
    stats.hardSolved,
    stats.ranking,
    stats.contributionPoint,
  ].join('|');
}

async function fetchLeetCodeStatsFallback(): Promise<LeetCodeStats | null> {
  try {
    const proxied = await fetchStatsProxy();
    const proxiedStats = normalizeLeetCodeStats(proxied?.leetcodeStats);
    if (proxiedStats) {
      saveLeetCodeStatsCache(proxiedStats);
      return proxiedStats;
    }

    const response = await fetch(LC_STATS_API_URL, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Stats API Error: ${response.status}`);
    }

    const stats = normalizeLeetCodeStats(await response.json());
    if (!stats) {
      throw new Error('Stats API payload invalid');
    }

    saveLeetCodeStatsCache(stats);
    return stats;
  } catch (error) {
    console.warn('LeetCode stats fallback failed, trying cached stats:', error);
    return loadLeetCodeStatsCache();
  }
}

function renderLeetCodeFallbackBadges() {
  const activeContainer = document.getElementById('lc-active-badge');
  const historyContainer = document.getElementById('lc-history-badges');

  if (activeContainer) {
    activeContainer.innerHTML = `
      <div class="relative w-12 h-12 mb-2 group-hover:scale-110 transition-transform">
        <div class="w-full h-full rounded-full border-2 border-neo-orange flex items-center justify-center bg-neo-orange/10">
          <i class="ri-fire-fill text-neo-orange text-2xl drop-shadow-[0_0_8px_rgba(255,159,28,0.5)]"></i>
        </div>
      </div>
      <span class="text-[10px] font-mono text-white text-center leading-tight max-w-[120px] px-1" title="Badge data unavailable">Badge data unavailable</span>
    `;
  }

  if (historyContainer) {
    historyContainer.innerHTML = LC_GENERIC_FALLBACK_BADGES.map(
      (badge) => `
        <div class="min-w-[145px] flex flex-col items-center group/badge px-1">
          <div class="w-10 h-10 mb-2 relative group-hover/badge:-translate-y-1 transition-transform cursor-pointer border-2 border-white/20 hover:border-neo-orange hover:shadow-[4px_4px_0_rgba(255,159,28,1)] rounded-full bg-white/5 flex items-center justify-center">
            <i class="${badge.icon} ${badge.color} text-xl drop-shadow-[2px_2px_0_rgba(0,0,0,1)]"></i>
          </div>
          <span class="text-[11px] font-mono text-gray-300 font-bold text-center w-full whitespace-nowrap" title="${escapeAttr(badge.name)}">${escapeAttr(badge.name)}</span>
        </div>
      `,
    ).join('');

    startBadgeLoop('lc-history-badges', BADGE_LOOP_SPEEDS.leetcodeFallback);
  }
}

async function renderLeetCodeBestEffortBadges(statusLabel = 'Fallback') {
  const cachedBadges = loadLeetCodeBadgeCache();
  if (cachedBadges) {
    const cachedSignature = buildLeetCodeBadgeSignature(cachedBadges);
    if (lcLastRenderedSignature !== cachedSignature) {
      renderLeetCodeBadges(cachedBadges);
      lcLastRenderedSignature = cachedSignature;
    }
    setLeetCodeBadgeStatus('Cached', 'offline');
    return;
  }

  const stats = await fetchLeetCodeStatsFallback();
  if (stats) {
    const statsSignature = buildLeetCodeStatsSignature(stats);
    if (lcLastRenderedSignature !== statsSignature) {
      renderLeetCodeStatsBadges(stats);
      lcLastRenderedSignature = statsSignature;
    }
    setLeetCodeBadgeStatus(statusLabel, 'offline');
    return;
  }

  const fallbackSignature = '__lc-fallback__';
  if (lcLastRenderedSignature !== fallbackSignature) {
    renderLeetCodeFallbackBadges();
    lcLastRenderedSignature = fallbackSignature;
  }
  setLeetCodeBadgeStatus('Fallback', 'offline');
}

function renderLeetCodeBadges(data: RawLeetCodeBadgesPayload) {
  const activeContainer = document.getElementById('lc-active-badge');
  const historyContainer = document.getElementById('lc-history-badges');
  const normalized = normalizeLeetCodeBadges(data);

  const activeBadge = normalized.activeBadge;
  if (activeContainer) {
    if (activeBadge?.displayName && activeBadge?.icon) {
      const iconUrl = activeBadge.icon.startsWith('http')
        ? activeBadge.icon
        : `https://leetcode.com${activeBadge.icon}`;
      activeContainer.innerHTML = `
        <div class="relative w-12 h-12 mb-2 group-hover:scale-110 transition-transform">
          <img src="${escapeAttr(iconUrl)}" alt="${escapeAttr(activeBadge.displayName)}" class="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(255,159,28,0.5)]">
        </div>
        <span class="text-[11px] font-mono text-white text-center leading-tight max-w-[150px] px-1" title="${escapeAttr(activeBadge.displayName)}">${escapeAttr(activeBadge.displayName)}</span>
      `;
    } else {
      activeContainer.innerHTML = `
        <i class="ri-lock-2-line text-2xl mb-1 text-gray-500"></i>
        <span class="text-[10px] font-mono text-gray-500">Locked</span>
      `;
    }
  }

  const badges = normalized.badges;
  if (historyContainer) {
    if (badges.length > 0) {
      historyContainer.innerHTML = badges
        .map((badge) => {
          const icon = badge.icon ?? '';
          const iconUrl = icon.startsWith('http')
            ? icon
            : `https://leetcode.com${icon}`;
          const name = badge.displayName ?? '';
          return `
            <div class="min-w-[145px] flex flex-col items-center group/badge px-1">
              <div class="w-10 h-10 mb-2 relative group-hover/badge:-translate-y-1 transition-transform cursor-pointer border-2 border-transparent hover:border-neo-orange p-0.5 rounded shadow-[0_0_0_rgba(255,159,28,0)] hover:shadow-[2px_2px_0_rgba(255,159,28,1)]">
                <img src="${escapeAttr(iconUrl)}" alt="${escapeAttr(name)}" class="w-full h-full object-contain drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
              </div>
              <span class="text-[11px] font-mono text-gray-300 font-bold text-center w-full whitespace-nowrap" title="${escapeAttr(name)}">${escapeAttr(name)}</span>
              <span class="text-[8px] font-mono text-neo-orange mt-1">${escapeAttr(badge.creationDate ?? '')}</span>
            </div>
          `;
        })
        .join('');

      startBadgeLoop('lc-history-badges', BADGE_LOOP_SPEEDS.leetcode);
    } else {
      historyContainer.innerHTML = `
        <div class="text-[10px] font-mono text-gray-500 w-full text-center py-4">No history awards</div>
      `;
    }
  }
}

async function fetchLeetCodeBadges(options: { force?: boolean; showLoading?: boolean } = {}) {
  const { force = false, showLoading = true } = options;
  const now = Date.now();

  if (!force && lcLastFetchAt && now - lcLastFetchAt < 30 * 1000) {
    return;
  }

  if (showLoading) {
    setLeetCodeBadgeStatus('Syncing...', 'loading');
  }

  if (!force && lcBadgesRateLimitedUntil && now < lcBadgesRateLimitedUntil) {
    await renderLeetCodeBestEffortBadges('Rate-Limited');
    lcLastFetchAt = Date.now();
    return;
  }

  try {
    const proxied = await fetchStatsProxy(force && !showLoading);
    let rawPayload: RawLeetCodeBadgesPayload | null =
      proxied?.leetcodeBadges ?? null;

    if (!rawPayload) {
      const response = await fetch(LC_BADGES_API_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      rawPayload = (await response.json()) as RawLeetCodeBadgesPayload;
    }

    const data = normalizeLeetCodeBadges(rawPayload);
    const previousSignature = loadLeetCodeBadgeSignature();
    const currentSignature = buildLeetCodeBadgeSignature(data);
    const shouldRender = lcLastRenderedSignature !== currentSignature;

    saveLeetCodeBadgeCache(data);
    saveLeetCodeBadgeSignature(currentSignature);

    if (shouldRender) {
      renderLeetCodeBadges(data);
      lcLastRenderedSignature = currentSignature;
    }

    if (previousSignature && previousSignature !== currentSignature) {
      setLeetCodeBadgeStatus('Updated', 'updated');
    } else {
      setLeetCodeBadgeStatus('Synced', 'online');
    }
  } catch (error) {
    console.error('Error fetching LeetCode badges:', error);
    const isRateLimited = String(
      error instanceof Error ? error.message : error,
    ).includes('429');
    if (isRateLimited) {
      lcBadgesRateLimitedUntil = Date.now() + LC_BADGES_RATE_LIMIT_COOLDOWN_MS;
    }

    await renderLeetCodeBestEffortBadges(isRateLimited ? 'Rate-Limited' : 'Fallback');
  } finally {
    lcLastFetchAt = Date.now();
  }
}

async function initLeetCodeBadgeSync() {
  await fetchLeetCodeBadges({ force: true });

  if (lcRefreshTimerId) {
    clearInterval(lcRefreshTimerId);
  }

  lcRefreshTimerId = setInterval(() => {
    if (document.visibilityState === 'visible') {
      void fetchLeetCodeBadges({ showLoading: false });
    }
  }, LC_BADGES_REFRESH_INTERVAL_MS);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const isStale =
      Date.now() - lcLastFetchAt > LC_BADGES_FOCUS_REFRESH_THRESHOLD_MS;
    if (isStale) {
      void fetchLeetCodeBadges({ showLoading: false });
    }
  });

  window.addEventListener('online', () => {
    void fetchLeetCodeBadges({ force: true, showLoading: false });
  });
}

if (document.getElementById('coding-stats')) {
  void initGitHubSection();
  void initLeetCodeBadgeSync();
}
