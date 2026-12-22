/** Small helpers so components never render empty labels or dead links. */
export const has = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim() !== '' : v != null && v !== false);
export const list = (v) => (Array.isArray(v) ? v.filter(has) : has(v) ? [v] : []);
/** "Jun 2025 – Aug 2025" / "Jun 2025 – Present" / "2024" / '' */
export function dateRange({ start, end, current } = {}) {
  const e = current ? 'Present' : end;
  if (has(start) && has(e)) return `${start} – ${e}`;
  return has(start) ? String(start) : has(e) ? String(e) : '';
}
export const isUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u.trim());
