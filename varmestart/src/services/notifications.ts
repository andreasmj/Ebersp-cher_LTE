import * as N from 'expo-notifications';
import { Linking, Platform } from 'react-native';
import { planNotices } from '../engine/notices';
import { fmtHM } from '../engine/time';
import type { NoticeData, Permission, SyncInput, TFn } from './notifications.types';

export type { NoticeData, Permission, SyncInput } from './notifications.types';

const CHANNEL = 'reminders';
const OURS = /^(remind|reserve):|^renew$/;
const supported = Platform.OS !== 'web';

/** Kalles én gang ved oppstart. */
export function configureNotifications(channelName: string) {
  if (!supported) return;
  N.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    N.setNotificationChannelAsync(CHANNEL, {
      name: channelName,
      importance: N.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    }).catch(() => {});
  }
}

export async function getPermission(): Promise<Permission> {
  if (!supported) return 'denied';
  try {
    const p = await N.getPermissionsAsync();
    if (p.granted) return 'granted';
    return p.canAskAgain && p.status === 'undetermined' ? 'undetermined' : p.canAskAgain ? 'undetermined' : 'denied';
  } catch {
    return 'denied';
  }
}

export async function requestPermission(): Promise<Permission> {
  if (!supported) return 'denied';
  try {
    const p = await N.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
    return p.granted ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export const openSystemSettings = () => Linking.openSettings().catch(() => {});

const DATE = N.SchedulableTriggerInputTypes.DATE;
const at = (date: number) => ({ type: DATE, date: new Date(date), channelId: CHANNEL }) as const;

/**
 * Planlegger kvelds-påminnelse (sendetid) og morgen-reserve (starttid) for alle usendte forekomster.
 * Trykk på påminnelsen åpner Meldinger med STARThhmm ferdig utfylt. Sendt forekomst får ingen varsler.
 * Idempotent: gamle påminnelser fjernes først, andre varsler (varmer-startet) røres ikke.
 */
export async function syncReminders(input: SyncInput): Promise<void> {
  if (!supported) return;
  if ((await getPermission()) !== 'granted') return;
  const { occurrences, now, t, vehicle } = input;
  try {
    const existing = await N.getAllScheduledNotificationsAsync();
    await Promise.all(existing.filter((n) => OURS.test(n.identifier)).map((n) => N.cancelScheduledNotificationAsync(n.identifier)));

    for (const n of planNotices(occurrences, input.repeating, now)) {
      const data: NoticeData = { kind: n.kind, command: n.command, alarmId: n.alarmId, dateKey: n.dateKey, startAt: n.startAt };
      const time = n.startAt ? fmtHM(n.startAt) : '';
      const content =
        n.kind === 'remind'
          ? { title: t('notif.remindTitle', { command: n.command ?? '' }), body: t('notif.remind', { time, vehicle }), sound: true }
          : n.kind === 'reserve'
            ? { title: t('notif.reserveTitle', { command: n.command ?? '' }), body: t('notif.reserve', { time, vehicle }), sound: true }
            : { title: t('app.name'), body: t('notif.renew') };
      await N.scheduleNotificationAsync({ identifier: n.id, content: { ...content, data: data as unknown as Record<string, unknown> }, trigger: at(n.at) });
    }
  } catch {
    // Varsler er en bekvemmelighet: feil her skal aldri stoppe appen.
  }
}

/** «Varmeren startet kl. 06:30 · slår seg av ca. 07:30». Ligger igjen i varselsenteret (og på klokken). */
export async function showHeatNotice(opts: { startAt: number; until: number | null; now: number; t: TFn }) {
  if (!supported || (await getPermission()) !== 'granted') return;
  const { startAt, until, now, t } = opts;
  try {
    await clearHeatNotice();
    await N.scheduleNotificationAsync({
      identifier: 'heat',
      content: {
        title: t('live.startedTitle', { time: fmtHM(startAt) }),
        body: until === null ? t('live.startedContinuous') : t('live.startedBody', { end: fmtHM(until) }),
        data: { kind: 'heat' } satisfies NoticeData,
      },
      trigger: startAt > now + 5000 ? at(startAt) : null,
    });
  } catch {}
}

/** STOP, eller en ny start som erstatter den forrige. */
export async function clearHeatNotice() {
  if (!supported) return;
  try {
    await N.cancelScheduledNotificationAsync('heat');
    const shown = await N.getPresentedNotificationsAsync();
    await Promise.all(
      shown.filter((n) => (n.request.content.data as NoticeData | undefined)?.kind === 'heat').map((n) => N.dismissNotificationAsync(n.request.identifier)),
    );
  } catch {}
}

/** Fjerner et vist varsel (og tvillingen, f.eks. reserven når påminnelsen er brukt). */
export async function dismissFor(alarmId: string, dateKey: string) {
  if (!supported) return;
  try {
    for (const k of ['remind', 'reserve']) {
      const id = `${k}:${alarmId}:${dateKey}`;
      await N.cancelScheduledNotificationAsync(id);
      await N.dismissNotificationAsync(id);
    }
  } catch {}
}

