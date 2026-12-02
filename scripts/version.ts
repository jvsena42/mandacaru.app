/**
 * Resolves the latest Mandacaru release tag at build time so the page can show it
 * without making any request from the visitor's browser.
 *
 * Order: APP_VERSION env var → GitHub API → undefined (badge is simply omitted).
 */
const RELEASES_API = 'https://api.github.com/repos/jvsena42/mandacaru/releases/latest';
const TAG_PATTERN = /^v?\d+\.\d+\.\d+(?:[-+][\w.]+)?$/;

export function normalizeTag(tag: unknown): string | undefined {
  if (typeof tag !== 'string') return undefined;
  const trimmed = tag.trim();
  if (!TAG_PATTERN.test(trimmed)) return undefined;
  return trimmed.startsWith('v') ? trimmed : `v${trimmed}`;
}

export async function resolveVersion(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<string | undefined> {
  const fromEnv = normalizeTag(env.APP_VERSION);
  if (fromEnv) return fromEnv;
  if (env.SKIP_VERSION_FETCH === '1') return undefined;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'mandacaru-site-build',
  };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;

  try {
    const res = await fetchImpl(RELEASES_API, { headers, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return undefined;
    const body = (await res.json()) as { tag_name?: unknown };
    return normalizeTag(body.tag_name);
  } catch {
    return undefined;
  }
}
