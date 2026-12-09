import type { Armed, HeaterStatus } from './types';
import { MIN } from './time';

export interface LastAction {
  command: string;
  at: number;
}

/**
 * Appen får ikke svar i Meldinger, så statusen er en antakelse ut fra det som er sendt.
 * Svaret fra modulen (STATUS) leses av brukeren i Meldinger.
 */
export function heaterStatus(
  armed: Armed | null,
  lastStart: LastAction | null,
  lastStop: LastAction | null,
  runtimeMin: number,
  now: number,
): HeaterStatus {
  const runMs = runtimeMin * MIN;
  const candidates: { since: number; until: number | null }[] = [];
  if (lastStart) candidates.push({ since: lastStart.at, until: runtimeMin === 0 ? null : lastStart.at + runMs });
  if (armed && armed.startAt <= now) candidates.push({ since: armed.startAt, until: runtimeMin === 0 ? null : armed.startAt + runMs });

  const running = candidates
    .filter((c) => c.since <= now && (c.until === null || now < c.until))
    .sort((a, b) => b.since - a.since)[0];
  if (running && !(lastStop && lastStop.at >= running.since)) return { kind: 'on', since: running.since, until: running.until };

  if (armed && armed.startAt > now) return { kind: 'scheduled', startAt: armed.startAt };
  if (lastStop) return { kind: 'off', at: lastStop.at };
  return { kind: 'unknown' };
}
