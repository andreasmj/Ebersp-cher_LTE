import { useEffect } from 'react';
import { AppState } from 'react-native';
import { listOccurrences } from '../engine/schedule';
import { useStore } from '../state/store';
import { resolveLang, translate } from '../i18n';
import { configureNotifications, syncReminders } from './notifications';

export function syncNow() {
  const { alarms, armed, settings } = useStore.getState();
  const lang = resolveLang(settings.lang);
  const now = Date.now();
  return syncReminders({
    occurrences: listOccurrences(alarms, armed, settings.eveningTime, now),
    repeating: alarms.some((a) => a.enabled && a.days.some(Boolean)),
    vehicle: settings.vehicle || translate(lang, 'settings.vehicleDefault'),
    now,
    t: (k, v) => translate(lang, k, v),
  });
}

/** Holder lokale varsler i takt med planene: ved oppstart, ved endringer og når appen åpnes igjen. */
export function useSyncEffects() {
  const lang = useStore((s) => s.settings.lang);
  useEffect(() => {
    configureNotifications(translate(resolveLang(lang), 'notif.channel'));
  }, [lang]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        useStore.getState().prune();
        syncNow();
      }, 400);
    };
    schedule();
    const unsub = useStore.subscribe((s, p) => {
      if (s.alarms !== p.alarms || s.armed !== p.armed || s.settings !== p.settings) schedule();
    });
    const app = AppState.addEventListener('change', (st) => st === 'active' && schedule());
    return () => {
      clearTimeout(timer);
      unsub();
      app.remove();
    };
  }, []);
}
