import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { isStartAt } from '../engine/commands';
import { hasNumber, toE164 } from '../engine/phone';
import { fmtHM } from '../engine/time';
import { useT } from '../i18n';
import { commitSend } from '../services/actions';
import { composeSms, smsUrl } from '../services/sms';
import { startFromCommand, useStore } from '../state/store';
import { Body, Btn, Card, Pill, Screen, Title } from '../ui/kit';
import { closeModal } from '../ui/nav';
import { useTheme } from '../ui/theme';

type Phase = 'idle' | 'opening' | 'ask' | 'done' | 'cancelled' | 'unavailable' | 'already';

/**
 * Sender én kommando: åpner meldingsappen med mottaker og tekst ferdig utfylt.
 * Både knappene på Hjem og trykk på en påminnelse havner her.
 */
export default function Send() {
  const { t } = useT();
  const th = useTheme();
  const p = useLocalSearchParams<{ command: string; alarmId?: string; dateKey?: string; startAt?: string; from?: string }>();
  const command = String(p.command ?? '');
  const { settings, armed } = useStore();
  const number = toE164(settings.region, settings.national);
  const startAt = p.startAt ? Number(p.startAt) : isStartAt(command) ? startFromCommand(command, Date.now()) : undefined;
  const [phase, setPhase] = useState<Phase>('idle');
  const started = useRef(false);

  const alreadySent = !!armed && isStartAt(command) && armed.command === command && (!p.dateKey || armed.dateKey === p.dateKey);

  const record = useCallback(
    async (result: 'sent' | 'cancelled') => {
      await commitSend({ command, result, alarmId: p.alarmId || undefined, dateKey: p.dateKey || undefined, startAt });
      if (result === 'sent') {
        setPhase('done');
        setTimeout(closeModal, 900);
      } else setPhase('cancelled');
    },
    [command, p.alarmId, p.dateKey, startAt],
  );

  const open = useCallback(async () => {
    setPhase('opening');
    const r = await composeSms(number, command);
    if (r === 'sent') return record('sent');
    if (r === 'cancelled') return record('cancelled');
    if (r === 'unknown') return setPhase('ask'); // Android svarer aldri: spør brukeren
    setPhase('unavailable');
  }, [number, command, record]);

  useEffect(() => {
    if (started.current || !hasNumber(settings.national) || !command) return;
    started.current = true;
    if (alreadySent && p.from) return setPhase('already');
    const id = setTimeout(open, 450); // gir skjermen tid til å vises (spesielt etter kaldstart fra varsel)
    return () => clearTimeout(id);
  }, [open, settings.national, command, alreadySent, p.from]);

  if (!hasNumber(settings.national)) {
    return (
      <Screen padTop={false}>
        <Title>{t('home.noNumber.title')}</Title>
        <Body sub>{t('home.noNumber.body')}</Body>
        <Btn title={t('home.noNumber.cta')} onPress={() => router.replace('/setup')} />
      </Screen>
    );
  }

  const explain = command === 'START' ? t('sheet.explain.start')
    : command === 'STOP' ? t('sheet.explain.stop')
    : command === 'STATUS' ? t('sheet.explain.status')
    : command === 'TEMP' ? t('sheet.explain.temp')
    : isStartAt(command) && startAt ? t('sheet.explain.startAt', { time: fmtHM(startAt) })
    : /TIMER1/.test(command) ? t('sheet.explain.timer')
    : '';

  return (
    <Screen padTop={false}>
      <Title>{t('sheet.title')}</Title>
      <Card>
        <Body sub>{t('sheet.to')}</Body>
        <Body strong selectable>{`${settings.vehicle || t('settings.vehicleDefault')} · ${number}`}</Body>
        <Body sub style={{ marginTop: 8 }}>{t('sheet.message')}</Body>
        <Body strong selectable style={{ fontSize: 28, letterSpacing: 1, fontVariant: ['tabular-nums'] }}>{command}</Body>
        {explain ? <Body sub>{explain}</Body> : null}
      </Card>
      {command === 'START' ? <Body sub>{t('sheet.garageWarning')}</Body> : null}

      {phase === 'opening' ? <Pill icon="chatbubble" text={t('send.opening')} /> : null}
      {phase === 'done' ? <Pill tone="on" icon="checkmark-circle" text={t('send.done')} /> : null}
      {phase === 'already' ? (
        <Card tone="ok">
          <Body strong>{t('home.sentAt', { time: armed ? fmtHM(armed.sentAt) : '' })}</Body>
          <Btn title={t('send.again')} kind="secondary" onPress={open} />
        </Card>
      ) : null}
      {phase === 'ask' ? (
        <Card tone="warn">
          <Body strong>{t('send.question')}</Body>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Btn title={t('send.yes')} icon="checkmark" onPress={() => record('sent')} style={{ flex: 1 }} />
            <Btn title={t('send.again')} kind="secondary" onPress={open} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : null}
      {phase === 'cancelled' ? (
        <Card>
          <Body style={{ color: th.danger }}>{t('send.notSent')}</Body>
          <Btn title={t('send.again')} icon="chatbubble" onPress={open} />
        </Card>
      ) : null}
      {phase === 'unavailable' ? (
        <Card tone="warn">
          <Body>{t('send.unavailable')}</Body>
          <Body strong selectable>{`${number}  ${command}`}</Body>
          <Btn title={t('send.again')} icon="chatbubble" onPress={() => Linking.openURL(smsUrl(number, command)).then(() => setPhase('ask')).catch(() => {})} />
        </Card>
      ) : null}

      <Btn title={t('common.close')} kind="ghost" onPress={closeModal} />
    </Screen>
  );
}
