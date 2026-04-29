export function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function isoToParts(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return { y: Number(m[1]), mo: Number(m[2]), d: Number(m[3]) };
}

export function makeISO(y: number, mo1: number, d: number) {
  return `${y}-${pad2(mo1)}-${pad2(d)}`;
}

export function startOfMonth(y: number, mo1: number) {
  return new Date(y, mo1 - 1, 1);
}

export function daysInMonth(y: number, mo1: number) {
  return new Date(y, mo1, 0).getDate();
}

// Monday-first: 0..6 for Mon..Sun
export function mondayIndex(date: Date) {
  const js = date.getDay(); // 0 Sun .. 6 Sat
  return (js + 6) % 7;
}

