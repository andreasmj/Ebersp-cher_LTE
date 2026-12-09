import type { Alarm, Armed, Occurrence } from './types';
import { MIN, HOUR, addDays, atTime, dateKey, hhmm, weekdayIndex } from './time';

/**
 * Modulen godtar STARThhmm bare inntil 24 timer frem. Vi sender senest 23 t 30 min før start.
 */
export const WINDOW_MS = 23.5 * HOUR;
export const HORIZON_DAYS = 14;

export const startFor = (departAt: number, preheatMin: number) => departAt - preheatMin * MIN;

/** Siste «kveldstid» (HH:MM) før starttiden. Starter varmeren 06:30 → kvelden før 21:00. */
export function eveningBefore(startAt: number, eveningTime: string): number {
  let ev = atTime(startAt, eveningTime);
  if (ev >= startAt) ev = addDays(ev, -1);
  return ev;
}

/**
 * Når START bør sendes: kvelden før, men aldri mer enn 23 t 30 før starten. Hvis en annen
 * (allerede sendt eller planlagt) start ligger mellom sendetid og starttid, venter vi til den har gått,
 * siden modulen bare husker én start om gangen.
 */
export function sendTimeFor(startAt: number, eveningTime: string, now: number, prevStart: number | null): number {
  let at = Math.max(eveningBefore(startAt, eveningTime), startAt - WINDOW_MS);
  if (prevStart !== null && prevStart < startAt && prevStart > at) at = prevStart + MIN;
  return Math.max(at, now);
}

/** Dato (avreisedag) for en én-gangs-plan lagret nå: i dag hvis starten ikke har gått, ellers i morgen. */
export function nextDateFor(depart: string, preheat: number, now: number): string {
  const todayDep = atTime(now, depart);
  return dateKey(startFor(todayDep, preheat) > now ? now : addDays(now, 1));
}

function matches(alarm: Alarm, day: number): boolean {
  const key = dateKey(day);
  if (alarm.days.some(Boolean)) return alarm.days[weekdayIndex(day)];
  return alarm.date === key;
}

export function listOccurrences(
  alarms: Alarm[],
  armed: Armed | null,
  eveningTime: string,
  now: number,
  horizonDays = HORIZON_DAYS,
): Occurrence[] {
  const byDay = new Map<string, Occurrence>();

  for (const alarm of alarms) {
    if (!alarm.enabled) continue;
    for (let i = 0; i < horizonDays; i++) {
      const day = addDays(now, i);
      if (!matches(alarm, day)) continue;
      const key = dateKey(day);
      const departAt = atTime(day, alarm.depart);
      const isArmed = armed && armed.alarmId === alarm.id && armed.dateKey === key;
      let startAt = startFor(departAt, alarm.preheat);
      if (isArmed) startAt = armed.startAt;
      if (startAt <= now) continue; // utført
      if (!isArmed && alarm.skipDates.includes(key)) continue;
      const occ: Occurrence = {
        alarmId: alarm.id,
        name: alarm.name,
        repeat: alarm.days.some(Boolean),
        dateKey: key,
        departAt,
        startAt,
        sendAt: isArmed ? armed.sentAt : 0,
        command: isArmed ? armed.command : 'START' + hhmm(startAt),
        sent: !!isArmed,
      };
      const cur = byDay.get(key);
      // Én plan per avreisedag: sendt vinner, så én-gangs, så tidligste start.
      const rank = (o: Occurrence) => [o.sent ? 0 : 1, o.repeat ? 1 : 0, o.startAt];
      if (!cur || cmp(rank(occ), rank(cur)) < 0) byDay.set(key, occ);
    }
  }

  const list = [...byDay.values()].sort((a, b) => a.startAt - b.startAt);

  // Sendetider, med ett-slot-regelen. En sendt start som ligger foran regnes som «forrige».
  let prevStart: number | null = armed && armed.startAt > now ? armed.startAt : null;
  for (const o of list) {
    if (!o.sent) o.sendAt = sendTimeFor(o.startAt, eveningTime, now, prevStart);
    prevStart = o.startAt;
  }
  return list;
}

function cmp(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}
