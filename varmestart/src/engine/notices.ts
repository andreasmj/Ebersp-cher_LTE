import type { Occurrence } from './types';
import { addDays, atTime } from './time';

export interface PlannedNotice {
  id: string;
  kind: 'remind' | 'reserve' | 'renew';
  at: number;
  command?: string;
  alarmId?: string;
  dateKey?: string;
  startAt?: number;
}

const LEAD = 5000; // varsler for tidspunkt som nesten er nå, vises som kort på Hjem i stedet

/**
 * Hvilke lokale varsler som skal ligge klare:
 *  - «remind» ved sendetid (kvelden før): trykk åpner Meldinger med STARThhmm,
 *  - «reserve» ved starttid: sikkerhetsnett hvis påminnelsen ble oversett,
 *  - «renew» dag 13 når det finnes gjentakende planer (planene regnes 14 dager frem).
 * Sendte forekomster har allerede gjort jobben sin og får ingen varsler.
 * Maks 2 × 14 + 1 = 29, godt under iOS-grensen på 64 ventende.
 */
export function planNotices(occurrences: Occurrence[], repeating: boolean, now: number): PlannedNotice[] {
  const out: PlannedNotice[] = [];
  for (const o of occurrences) {
    if (o.sent) continue;
    const base = { alarmId: o.alarmId, dateKey: o.dateKey, startAt: o.startAt };
    if (o.sendAt > now + LEAD) out.push({ id: `remind:${o.alarmId}:${o.dateKey}`, kind: 'remind', at: o.sendAt, command: o.command, ...base });
    if (o.startAt > now + LEAD) out.push({ id: `reserve:${o.alarmId}:${o.dateKey}`, kind: 'reserve', at: o.startAt, command: 'START', ...base });
  }
  if (repeating) out.push({ id: 'renew', kind: 'renew', at: atTime(addDays(now, 13), '18:00') });
  return out;
}
