export const MIN = 60_000;
export const HOUR = 60 * MIN;

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const pad3 = (n: number) => String(n).padStart(3, '0');

/** «0630», brukes i kommandoen STARThhmm. */
export const hhmm = (ms: number) => {
  const d = new Date(ms);
  return pad2(d.getHours()) + pad2(d.getMinutes());
};
/** «06:30». */
export const fmtHM = (ms: number) => {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
/** «YYYY-MM-DD» i lokal tid. */
export const dateKey = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

export function parseHM(hm: string): [number, number] {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm);
  if (!m) return [0, 0];
  return [Math.min(23, Number(m[1])), Math.min(59, Number(m[2]))];
}

/** Dagen `day` (lokal) klokken `hm`. */
export function atTime(day: Date | number, hm: string): number {
  const d = new Date(day);
  const [h, m] = parseHM(hm);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/** Samme klokkeslett `days` dager frem (følger sommertid). */
export function addDays(ms: number, days: number): number {
  const d = new Date(ms);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** Mandag = 0 … søndag = 6. */
export const weekdayIndex = (ms: number) => (new Date(ms).getDay() + 6) % 7;

export const sameDay = (a: number, b: number) => dateKey(a) === dateKey(b);
