/**
 * Due dates are calendar days, not instants, so they are handled as
 * YYYY-MM-DD strings. That avoids time zone shifts, and they sort and
 * compare correctly as plain strings.
 */
export function dayFromToday(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
