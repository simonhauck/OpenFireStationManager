/** "1 Teil", "3 Teile" */
export function countLabel(
  count: number,
  singular = "Teil",
  plural = "Teile",
): string {
  return `${count} ${count === 1 ? singular : plural}`
}
