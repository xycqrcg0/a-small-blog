export function formatDate(iso: string) {
  // 2026-03-22 -> 2026/03/22 (更像“归档”风格，也避免本地化差异)
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return `${m[1]}/${m[2]}/${m[3]}`;
}

