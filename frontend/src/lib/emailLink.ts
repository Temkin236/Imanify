/** What a link from an Imanify email asks for. Supabase puts it after the # of the address. */
export type EmailLink =
  | { kind: 'reset'; accessToken: string; refreshToken: string }
  | { kind: 'confirmed' }
  | { kind: 'expired' };

export function parseEmailLink(hash: string): EmailLink | null {
  const values = new URLSearchParams(hash.replace(/^#/, ''));
  if (values.has('error')) return { kind: 'expired' };
  const accessToken = values.get('access_token');
  const refreshToken = values.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  return values.get('type') === 'recovery' ? { kind: 'reset', accessToken, refreshToken } : { kind: 'confirmed' };
}

/** Reads the link once and takes its tokens out of the address bar and the history. */
export function takeEmailLink(): EmailLink | null {
  const link = parseEmailLink(window.location.hash);
  if (link) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  return link;
}
