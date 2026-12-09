import { useEffect } from 'react';
import { router } from 'expo-router';
import * as N from 'expo-notifications';
import { useStore } from '../state/store';
import type { NoticeData } from './notifications.types';

/**
 * Trykk på en påminnelse → åpne Meldinger med kommandoen ferdig utfylt. Varselet fjernes samtidig.
 * Virker både når appen er lukket (kaldstart), i bakgrunnen og i forgrunnen.
 */
export function useNotificationTaps() {
  const response = N.useLastNotificationResponse();
  useEffect(() => {
    if (!response || response.actionIdentifier !== N.DEFAULT_ACTION_IDENTIFIER) return;
    const req = response.notification.request;
    const key = `${req.identifier}@${response.notification.date}`;
    const { handled, markHandled } = useStore.getState();
    if (handled.includes(key)) return;
    markHandled(key);
    N.dismissNotificationAsync(req.identifier).catch(() => {});
    const d = req.content.data as unknown as NoticeData | undefined;
    if (d && (d.kind === 'remind' || d.kind === 'reserve') && d.command) {
      // Ved kaldstart må navigatoren rekke å monteres før vi navigerer.
      setTimeout(() => {
        router.push({
          pathname: '/send',
          params: { command: d.command, alarmId: d.alarmId ?? '', dateKey: d.dateKey ?? '', startAt: String(d.startAt ?? ''), from: d.kind },
        });
      }, 250);
    }
  }, [response]);
}
