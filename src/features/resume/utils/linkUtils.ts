const UNSAFE_PROTOCOL_RE = /^(javascript|data|vbscript|file|about):/i;
const HTTP_PROTOCOL_RE = /^https?:\/\//i;
const BARE_URL_LOOKALIKE_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i;

/**
 * Normalizes a web URL for clickable hyperlinks across DOM, PDF, and DOCX.
 * Auto-prepends https:// for bare domains (e.g. "linkedin.com/in/..." or "example.vercel.app")
 * and rejects unsafe or malformed URIs.
 */
export function normalizeExternalUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  if (UNSAFE_PROTOCOL_RE.test(trimmed)) return null;

  const candidate = HTTP_PROTOCOL_RE.test(trimmed)
    ? trimmed
    : BARE_URL_LOOKALIKE_RE.test(trimmed)
    ? `https://${trimmed}`
    : null;

  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Normalizes an email address into a valid mailto: URI.
 */
export function normalizeMailtoHref(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^mailto:/i, '').trim();
  if (!cleaned || /\s/.test(cleaned)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return null;
  return `mailto:${cleaned}`;
}

/**
 * Normalizes a phone string into a valid tel: URI.
 */
export function normalizeTelHref(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const hasLeadingPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 5) return null;
  return `tel:${hasLeadingPlus ? '+' : ''}${digits}`;
}

/**
 * Resolves the appropriate hyperlink href for a semantic field value, or null if plain text.
 */
export function resolveSemanticHref(
  kind: 'email' | 'phone' | 'tel' | 'url' | 'auto',
  raw?: string
): string | null {
  if (!raw || typeof raw !== 'string') return null;
  switch (kind) {
    case 'email':
      return normalizeMailtoHref(raw);
    case 'phone':
    case 'tel':
      return normalizeTelHref(raw);
    case 'url':
      return normalizeExternalUrl(raw);
    case 'auto': {
      const trimmed = raw.trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return normalizeMailtoHref(trimmed);
      }
      if (HTTP_PROTOCOL_RE.test(trimmed)) {
        return normalizeExternalUrl(trimmed);
      }
      return null;
    }
  }
}
