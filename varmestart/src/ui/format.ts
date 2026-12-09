import { useEffect, useState } from 'react';
import { addDays, dateKey, fmtHM } from '../engine/time';
import type { TFn } from '../services/notifications.types';

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const dayIdx = (ms: number) => (new Date(ms).getDay() + 6) % 7;

/** «i kveld kl. 21:00» for sendetider i dag etter kl. 17, ellers som describeWhen. */
export function describeSend(ms: number, now: number, t: TFn): string {
  return dateKey(ms) === dateKey(now) && new Date(ms).getHours() >= 17 ? t('plan.tonight', { time: fmtHM(ms) }) : describeWhen(ms, now, t);
}

/** «i dag kl. 06:30» / «i morgen kl. 06:30» / «mandag kl. 06:30». */
export function describeWhen(ms: number, now: number, t: TFn): string {
  const time = fmtHM(ms);
  const k = dateKey(ms);
  if (k === dateKey(now)) return t('common.todayAt', { time });
  if (k === dateKey(addDays(now, 1))) return t('common.tomorrowAt', { time });
  const code = t('meta.code');
  const name = t(`days.long.${DAY_KEYS[dayIdx(ms)]}`);
  const day = code === 'en' || code === 'de' ? name : name.toLocaleLowerCase(code); // «mandag kl. 06:30», men «Monday at»
  return t('common.dayAt', { day, time });
}

export function daysLabel(days: boolean[], t: TFn): string {
  const n = days.filter(Boolean).length;
  if (n === 7) return t('days.everyday');
  if (n === 5 && days.slice(0, 5).every(Boolean)) return t('days.weekdays');
  if (n === 2 && days[5] && days[6]) return t('days.weekend');
  return DAY_KEYS.filter((_, i) => days[i]).map((k) => t(`days.long.${k}`).slice(0, 3)).join(' ');
}

export const dayLetter = (i: number, t: TFn) => t(`days.${DAY_KEYS[i]}`);

/** Gir `Date.now()` og oppdaterer hvert `ms` (til nedtellinger og «send nå»). */
export function useNow(ms = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
