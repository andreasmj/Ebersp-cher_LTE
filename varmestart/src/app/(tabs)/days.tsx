import React, { useMemo } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { listOccurrences, startFor } from '../../engine/schedule';
import { atTime, fmtHM } from '../../engine/time';
import { useT } from '../../i18n';
import { useStore } from '../../state/store';
import { Body, Btn, Card, Pill, Screen, Title } from '../../ui/kit';
import { PermissionCard } from '../../ui/PermissionCard';
import { daysLabel, describeWhen, useNow } from '../../ui/format';
import { useTheme } from '../../ui/theme';

export default function Days() {
  const { t } = useT();
  const th = useTheme();
  const now = useNow();
  const { alarms, armed, settings, setEnabled } = useStore();
  const occ = useMemo(() => listOccurrences(alarms, armed, settings.eveningTime, now), [alarms, armed, settings.eveningTime, now]);
  const sorted = [...alarms].sort((a, b) => a.depart.localeCompare(b.depart));

  return (
    <Screen>
      <Title>{t('sched.title')}</Title>
      {alarms.length > 0 ? <PermissionCard /> : null}
      {sorted.length === 0 ? (
        <Card>
          <Body strong>{t('sched.empty.title')}</Body>
          <Body sub>{t('sched.empty.body')}</Body>
        </Card>
      ) : null}
      {sorted.map((a) => {
        const nextOcc = occ.find((o) => o.alarmId === a.id);
        const startToday = fmtHM(startFor(atTime(now, a.depart), a.preheat));
        const repeats = a.days.some(Boolean);
        return (
          <Pressable key={a.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/alarm/[id]', params: { id: a.id } })}>
            <Card style={{ opacity: a.enabled ? 1 : 0.55 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Body strong style={{ fontSize: 34, lineHeight: 40, letterSpacing: -1 }}>{a.depart}</Body>
                  <Body sub>{[a.name, repeats ? daysLabel(a.days, t) : t('sched.once')].filter((x, i, arr) => x && arr.indexOf(x) === i).join(' · ')}</Body>
                </View>
                <Switch
                  accessibilityLabel={a.name || a.depart}
                  value={a.enabled}
                  onValueChange={(v) => setEnabled(a.id, v)}
                  trackColor={{ true: th.accent, false: th.line }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <Body sub>{t('sched.heaterStarts', { time: startToday })}</Body>
              {a.enabled ? (
                nextOcc ? <Pill icon="time" text={t('sched.nextRun', { when: describeWhen(nextOcc.startAt, now, t) })} /> : <Pill text={t('sched.nextNone')} />
              ) : (
                <Pill text={t('sched.inactive')} />
              )}
            </Card>
          </Pressable>
        );
      })}
      <Btn title={t('sched.new')} icon="add" onPress={() => router.push({ pathname: '/alarm/[id]', params: { id: 'new' } })} />
    </Screen>
  );
}
