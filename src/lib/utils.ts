const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const SHORT_DATE_WITH_YEAR_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const MATCH_STOPWORDS = new Set([
  "yang",
  "dan",
  "atau",
  "dari",
  "dengan",
  "untuk",
  "pada",
  "ini",
  "itu",
  "ada",
  "tidak",
  "bukan",
  "sudah",
  "belum",
  "hilang",
  "temuan",
  "ditemukan",
  "kehilangan",
  "barang",
  "milik",
  "warna",
  "dekat",
  "sekitar",
  "depan",
  "belakang",
  "samping",
  "dalam",
  "luar",
  "lantai",
  "gedung",
  "ruang",
  "kampus",
]);

/**
 * Formats an ISO timestamp into a concise Indonesian relative time string,
 * falling back to a short date if older than 7 days.
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);

  if (diffSeconds < 60) {
    return "Baru saja";
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} menit lalu`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 7) {
    return `${diffDays} hari lalu`;
  }

  if (date.getFullYear() === now.getFullYear()) {
    return SHORT_DATE_FORMATTER.format(date);
  }

  return SHORT_DATE_WITH_YEAR_FORMATTER.format(date);
}

/**
 * Sanitizes and escapes user input so it is safe to interpolate into
 * Supabase/PostgREST `.or()` and `ilike` filter expressions.
 */
export function sanitizeSearchQuery(input: string): string {
  return input
    .trim()
    .replace(/[,()*]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts up to `maxKeywords` meaningful sanitized keywords (>= 3 chars)
 * from title and location strings for semi-automatic report matching.
 */
export function extractMatchKeywords(
  title: string,
  location: string,
  maxKeywords = 5
): string[] {
  const rawTokens = `${title} ${location}`
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

  const uniqueKeywords: string[] = [];
  const seen = new Set<string>();

  for (const token of rawTokens) {
    if (token.length < 3 || MATCH_STOPWORDS.has(token)) {
      continue;
    }

    const sanitized = sanitizeSearchQuery(token);
    if (sanitized.length < 3 || seen.has(sanitized)) {
      continue;
    }

    seen.add(sanitized);
    uniqueKeywords.push(sanitized);

    if (uniqueKeywords.length >= maxKeywords) {
      break;
    }
  }

  return uniqueKeywords;
}
