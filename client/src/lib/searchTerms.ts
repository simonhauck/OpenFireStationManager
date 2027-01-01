/**
 * Whether every comma-separated term of a search occurs in one of the texts,
 * ignoring case. An empty search matches everything.
 */
export function matchesSearch(
  searchTerm: string,
  texts: (string | undefined)[],
): boolean {
  const haystack = texts.filter(Boolean).join(" ").toLowerCase()
  return searchTerm
    .toLowerCase()
    .split(",")
    .map((term) => term.trim())
    .every((term) => haystack.includes(term))
}
