import { dateKey, MIN } from '../engine/time';
import { isStartAt } from '../engine/commands';
import { useStore, startFromCommand, type SentEvent } from '../state/store';
import { translate, resolveLang } from '../i18n';
import { clearHeatNotice, dismissFor, showHeatNotice } from './notifications';

/**
 * Registrerer at en kommando er sendt og holder varslene i takt:
 * STOP fjerner «varmer startet», START viser det, sendt forekomst mister påminnelsene sine.
 */
export async function commitSend(e: SentEvent): Promise<void> {
  const now = e.now ?? Date.now();
  useStore.getState().commit({ ...e, now });
  if (e.result === 'cancelled') return;

  const { settings } = useStore.getState();
  const t = (k: string, v?: Record<string, string | number>) => translate(resolveLang(settings.lang), k, v);
  const runMs = settings.runtime * MIN;

  if (e.alarmId && e.dateKey) await dismissFor(e.alarmId, e.dateKey);

  if (e.command === 'STOP') return clearHeatNotice();
  if (!settings.heatNotice) return;
  if (e.command === 'START') return showHeatNotice({ startAt: now, until: runMs ? now + runMs : null, now, t });
  if (isStartAt(e.command)) {
    const startAt = e.startAt ?? startFromCommand(e.command, now);
    return showHeatNotice({ startAt, until: runMs ? startAt + runMs : null, now, t });
  }
}

export const todayKey = () => dateKey(Date.now());
