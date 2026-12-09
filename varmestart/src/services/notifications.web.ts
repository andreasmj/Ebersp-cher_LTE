// Nettleser-forhåndsvisning: ingen lokale varsler. Samme API som notifications.ts.
import type { Permission, SyncInput, TFn } from './notifications.types';

export type { NoticeData, Permission, SyncInput } from './notifications.types';

let granted = false;
export const configureNotifications = (_channelName: string) => {};
export const getPermission = async (): Promise<Permission> => (granted ? 'granted' : 'undetermined');
export const requestPermission = async (): Promise<Permission> => {
  granted = true;
  return 'granted';
};
export const openSystemSettings = () => {};
export const syncReminders = async (_i: SyncInput) => {};
export const showHeatNotice = async (_o: { startAt: number; until: number | null; now: number; t: TFn }) => {};
export const clearHeatNotice = async () => {};
export const dismissFor = async (_alarmId: string, _dateKey: string) => {};
