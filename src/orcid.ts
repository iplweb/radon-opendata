/**
 * Normalise an ORCID to its 16-character canonical form (digits + optional
 * trailing `X` checksum), stripping any `orcid.org` URL, whitespace and dashes.
 *
 * Returns `null` when the value is missing or not a well-formed ORCID, so the
 * result can be compared safely without accidental empty-string matches.
 */
export function normalizeOrcid(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const stripped = value
    .trim()
    .replace(/^https?:\/\/orcid\.org\//i, "")
    .replace(/[\s-]/g, "")
    .toUpperCase();
  return /^[0-9]{15}[0-9X]$/.test(stripped) ? stripped : null;
}

/**
 * Whether two values denote the same ORCID. `false` if either side is missing
 * or malformed — never treats "both invalid" as a match.
 */
export function orcidMatches(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const na = normalizeOrcid(a);
  const nb = normalizeOrcid(b);
  return na !== null && na === nb;
}
