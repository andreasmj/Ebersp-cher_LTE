import type { Occurrence } from '../engine/types';

export type Permission = 'granted' | 'denied' | 'undetermined';

export interface NoticeData {
  kind: 'remind' | 'reserve' | 'renew' | 'heat';
  command?: string;
  alarmId?: string;
  dateKey?: string;
  startAt?: number;
}

export type TFn = (key: string, vars?: Record<string, string | number>) => string;

export interface SyncInput {
  occurrences: Occurrence[];
  repeating: boolean;
  vehicle: string;
  now: number;
  t: TFn;
}
