import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { listOccurrences } from '../../engine/schedule';
import { heaterStatus } from '../../engine/status';
import { fmtHM, MIN } from '../../engine/time';
import { hasNumber, toE164 } from '../../engine/phone';
import { useT } from '../../i18n';
import { useStore } from '../../state/store';
import { Body, Btn, Card, Pill, Row, Screen, SectionTitle, Title } from '../../ui/kit';
import { PermissionCard } from '../../ui/PermissionCard';
import { describeSend, describeWhen, useNow } from '../../ui/format';
import { useTheme } from '../../ui/theme';

function go(command: string, extra: Record<string, string> = {}) {
  router.push({ pathname: '/send', params: { command, ...extra } });
}

export default function Home() {
  const { t } = useT();
  const th = useTheme();
  const now = useNow();
  const { settings, alarms, armed, lastStart, lastStop, log } = useStore();
  const ready = hasNumber(settings.national);
  const vehicle = settings.vehicle || t('settings.vehicleDefault');

  const occ = useMemo(() => listOccurrences(alarms, armed, settings.eveningTime, now), [alarms, armed, settings.eveningTime, now]);
  const next = occ[0];
  const status = heaterStatus(armed, lastStart, lastStop, settings.runtime, now);

  const pill = (() => {
    switch (status.kind) {
      case 'on':
        return <Pill tone="on" icon="flame" text={`${t('home.status.started')} · ${t('home.status.assumed', { time: fmtHM(status.since) })}`} />;
      case 'scheduled':
        return <Pill icon="time" text={`${t('home.status.scheduled')} · ${fmtHM(status.startAt)}`} />;
      case 'off':
        return <Pill icon="snow" text={t('home.status.stopped')} />;
      default:
        return <Pill icon="help-circle" text={t('home.status.unknown')} />;
    }
  })();

  const due = next && !next.sent && next.sendAt <= now;

  return (
    <Screen>
      <Title sub={ready ? `${settings.dial} ${settings.national}` : undefined}>{vehicle}</Title>
      {pill}
      {status.kind === 'on' && status.until ? <Body sub>{t('home.runsUntil', { time: fmtHM(status.until) })}</Body> : null}

      {!ready ? (
        <Card tone="warn">
          <Body strong>{t('home.noNumber.title')}</Body>
          <Body sub>{t('home.noNumber.body')}</Body>
          <Btn title={t('home.noNumber.cta')} icon="call" onPress={() => router.push('/setup')} />
        </Card>
      ) : (
        <>
          <Row style={{ marginTop: 4 }}>
            <Btn big title={t('home.start')} icon="flame" onPress={() => go('START')} style={{ flex: 1 }} />
            <Btn big title={t('home.stop')} icon="stop-circle" kind="secondary" onPress={() => go('STOP')} style={{ flex: 1 }} />
          </Row>
          <Row>
            <Btn title={t('home.quick.temp')} icon="thermometer" kind="secondary" onPress={() => go('TEMP')} style={{ flex: 1 }} />
            <Btn title={t('home.quick.status')} icon="pulse" kind="secondary" onPress={() => go('STATUS')} style={{ flex: 1 }} />
          </Row>
        </>
      )}

      {alarms.length > 0 ? <PermissionCard /> : null}

      <SectionTitle>{t('home.next')}</SectionTitle>
      <Card tone={due ? 'warn' : undefined}>
        {next ? (
          <>
            <Body strong style={{ fontSize: 20 }}>{describeWhen(next.startAt, now, t)}</Body>
            <Body sub>
              {[next.name, t('home.departAt', { time: fmtHM(next.departAt) })].filter(Boolean).join(' · ')}
            </Body>
            {next.sent ? (
              <Pill tone="neutral" icon="checkmark-circle" text={`${t('home.sentAt', { time: describeWhen(next.sendAt, now, t) })} · ${next.command}`} />
            ) : due ? (
              <>
                <Body>{t('home.dueNow', { command: next.command, depart: fmtHM(next.departAt) })}</Body>
                <Btn
                  title={`${t('home.sendNow')} · ${next.command}`}
                  icon="send"
                  disabled={!ready}
                  onPress={() => go(next.command, { alarmId: next.alarmId, dateKey: next.dateKey, startAt: String(next.startAt) })}
                />
              </>
            ) : (
              <Body sub>{t('home.sendsTonight', { when: describeSend(next.sendAt, now, t) })}</Body>
            )}
            <Row style={{ marginTop: 4 }}>
              {next.sent ? (
                <Btn title={t('home.cancel')} kind="ghost" onPress={() => go('STOP')} />
              ) : (
                <Btn title={t('sched.skipNext')} kind="ghost" onPress={() => useStore.getState().skip(next.alarmId, next.dateKey)} />
              )}
            </Row>
          </>
        ) : (
          <>
            <Body sub>{t('home.nextNone')}</Body>
            <Btn title={t('sched.new')} icon="add" kind="secondary" onPress={() => router.push('/alarm/new')} />
          </>
        )}
      </Card>

      {log.length > 0 ? (
        <>
          <SectionTitle>{t('home.recent')}</SectionTitle>
          <Card>
            {log.slice(0, 5).map((e, i) => (
              <View key={`${e.at}-${i}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Body strong>{e.command}</Body>
                <Body sub style={{ color: e.result === 'cancelled' ? th.danger : th.sub }}>
                  {describeWhen(e.at, now, t)} · {e.result === 'cancelled' ? t('log.cancelled') : t('log.sent')}
                </Body>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
