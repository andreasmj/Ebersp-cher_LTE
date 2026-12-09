import React, { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useT } from '../i18n';
import { getPermission, openSystemSettings, requestPermission, type Permission } from '../services/notifications';
import { syncNow } from '../services/useSync';
import { Body, Btn, Card } from './kit';

export function useNotificationPermission() {
  const [perm, setPerm] = useState<Permission | null>(null);
  const refresh = useCallback(() => getPermission().then(setPerm), []);
  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => sub.remove();
  }, [refresh]);
  const ask = useCallback(async () => {
    const p = await requestPermission();
    setPerm(p);
    if (p === 'granted') syncNow();
  }, []);
  return { perm, ask };
}

/** Vises bare når påminnelser er i bruk og varsler ikke er slått på. */
export function PermissionCard() {
  const { t } = useT();
  const { perm, ask } = useNotificationPermission();
  if (!perm || perm === 'granted') return null;
  return (
    <Card tone="warn">
      <Body strong>{t('notif.permission.title')}</Body>
      <Body sub>{perm === 'denied' ? t('notif.permission.denied') : t('notif.permission.body')}</Body>
      <Btn title={perm === 'denied' ? t('notif.permission.open') : t('notif.permission.cta')} icon="notifications" onPress={perm === 'denied' ? openSystemSettings : ask} />
    </Card>
  );
}
