import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from './storage';
import { isStartAt } from '../engine/commands';
import { addDays, atTime, dateKey, MIN } from '../engine/time';
import type { Alarm, Armed, LogEntry, LogResult, Settings } from '../engine/types';
import type { LastAction } from '../engine/status';

export const DEFAULT_SETTINGS: Settings = {
  region: 'NO',
  dial: '+47',
  national: '',
  vehicle: '',
  eveningTime: '21:00',
  defaultPreheat: 30,
  runtime: 60,
  pin: '1234',
  lang: 'system',
  heatNotice: true,
};

export interface SentEvent {
  command: string;
  result: LogResult;
  /** Når en planlagt forekomst sendes: hvilken. */
  alarmId?: string;
  dateKey?: string;
  startAt?: number;
  now?: number;
}

interface State {
  settings: Settings;
  alarms: Alarm[];
  armed: Armed | null;
  lastStart: LastAction | null;
  lastStop: LastAction | null;
  log: LogEntry[];
  /** Varsler brukeren allerede har trykket på, så de ikke åpnes to ganger. */
  handled: string[];

  setSettings: (p: Partial<Settings>) => void;
  saveAlarm: (a: Alarm) => void;
  removeAlarm: (id: string) => void;
  setEnabled: (id: string, enabled: boolean) => void;
  skip: (alarmId: string, key: string) => void;
  unskip: (alarmId: string, key: string) => void;
  commit: (e: SentEvent) => void;
  markHandled: (key: string) => void;
  prune: (now?: number) => void;
  reset: () => void;
}

/** Starttid fra «START0630»: i dag hvis den ikke har gått, ellers i morgen. */
export function startFromCommand(command: string, now: number): number {
  const hm = `${command.slice(5, 7)}:${command.slice(7, 9)}`;
  const today = atTime(now, hm);
  return today > now ? today : addDays(today, 1);
}

const initial = {
  settings: DEFAULT_SETTINGS,
  alarms: [] as Alarm[],
  armed: null as Armed | null,
  lastStart: null as LastAction | null,
  lastStop: null as LastAction | null,
  log: [] as LogEntry[],
  handled: [] as string[],
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,

      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),

      saveAlarm: (a) =>
        set((s) => ({ alarms: s.alarms.some((x) => x.id === a.id) ? s.alarms.map((x) => (x.id === a.id ? a : x)) : [...s.alarms, a] })),

      removeAlarm: (id) =>
        set((s) => ({ alarms: s.alarms.filter((a) => a.id !== id), armed: s.armed?.alarmId === id ? null : s.armed })),

      setEnabled: (id, enabled) => set((s) => ({ alarms: s.alarms.map((a) => (a.id === id ? { ...a, enabled } : a)) })),

      skip: (alarmId, key) =>
        set((s) => ({
          alarms: s.alarms.map((a) => (a.id === alarmId && !a.skipDates.includes(key) ? { ...a, skipDates: [...a.skipDates, key] } : a)),
        })),

      unskip: (alarmId, key) =>
        set((s) => ({ alarms: s.alarms.map((a) => (a.id === alarmId ? { ...a, skipDates: a.skipDates.filter((k) => k !== key) } : a)) })),

      commit: (e) => {
        const now = e.now ?? Date.now();
        const entry: LogEntry = { at: now, command: e.command, result: e.result };
        const log = [entry, ...get().log].slice(0, 30);
        if (e.result === 'cancelled') return set({ log });

        if (isStartAt(e.command)) {
          const startAt = e.startAt ?? startFromCommand(e.command, now);
          const armed: Armed = { alarmId: e.alarmId ?? '', dateKey: e.dateKey ?? dateKey(startAt), startAt, command: e.command, sentAt: now };
          return set({ log, armed });
        }
        if (e.command === 'START') return set({ log, lastStart: { command: 'START', at: now } });
        if (e.command === 'STOP') {
          const { armed, alarms } = get();
          // STOP sletter den forhåndsprogrammerte starten i modulen. Da skal appen heller ikke minne deg på den dagen.
          const next = armed
            ? alarms.map((a) => (a.id === armed.alarmId && !a.skipDates.includes(armed.dateKey) ? { ...a, skipDates: [...a.skipDates, armed.dateKey] } : a))
            : alarms;
          return set({ log, armed: null, alarms: next, lastStop: { command: 'STOP', at: now } });
        }
        set({ log });
      },

      markHandled: (key) => set((s) => ({ handled: [key, ...s.handled.filter((k) => k !== key)].slice(0, 30) })),

      prune: (now = Date.now()) =>
        set((s) => {
          const today = dateKey(now);
          const armed = s.armed && s.armed.startAt + Math.max(s.settings.runtime, 1) * MIN < now ? null : s.armed;
          const alarms = s.alarms
            .filter((a) => a.days.some(Boolean) || !a.date || a.date >= today)
            .map((a) => (a.skipDates.some((k) => k < today) ? { ...a, skipDates: a.skipDates.filter((k) => k >= today) } : a));
          return { armed, alarms };
        }),

      reset: () => set({ ...initial }),
    }),
    {
      name: 'varmestart.v1',
      storage: createJSONStorage(() => storage),
      version: 1,
      partialize: (s) => ({
        settings: s.settings, alarms: s.alarms, armed: s.armed, lastStart: s.lastStart, lastStop: s.lastStop, log: s.log, handled: s.handled,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) } };
      },
    },
  ),
);
