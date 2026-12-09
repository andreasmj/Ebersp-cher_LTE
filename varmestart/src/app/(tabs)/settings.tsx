import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { CMD, isValidPin, parseRuntime } from '../../engine/commands';
import { LANGS, type Lang } from '../../engine/types';
import { languageName, useT } from '../../i18n';
import { useStore } from '../../state/store';
import { Body, Btn, Card, Chip, Field, Ionicons, Row, Screen, SectionTitle, Title } from '../../ui/kit';
import { NumberForm } from '../../ui/NumberForm';
import { useNotificationPermission } from '../../ui/PermissionCard';
import { TimeField } from '../../ui/TimeField';
import { useTheme } from '../../ui/theme';
import { openSystemSettings } from '../../services/notifications';

const PREHEAT = [10, 15, 20, 30, 45, 60];
/** Fylles inn når Tanum Studio har en utviklerside i butikkene. Tom = raden skjules. */
const MORE_APPS_URL: string = (Constants.expoConfig?.extra as any)?.moreApps?.[Platform.OS === 'ios' ? 'ios' : 'android'] ?? '';

function go(command: string) {
  router.push({ pathname: '/send', params: { command } });
}

export default function Settings() {
  const { t } = useT();
  const th = useTheme();
  const { settings, setSettings, reset } = useStore();
  const { perm, ask } = useNotificationPermission();
  const [runtime, setRuntime] = useState(String(settings.runtime));
  const runtimeNum = parseRuntime(runtime);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const confirmDelete = () =>
    Alert.alert(t('settings.deleteAll'), t('settings.deleteConfirm'), [
      { text: t('sheet.cancel'), style: 'cancel' },
      { text: t('settings.deleteAll'), style: 'destructive', onPress: () => reset() },
    ]);

  return (
    <Screen>
      <Title>{t('settings.title')}</Title>

      <SectionTitle>{t('settings.module')}</SectionTitle>
      <Card>
        <NumberForm />
        <Field label={t('settings.vehicleName')} placeholder={t('settings.vehicleDefault')} value={settings.vehicle} onChangeText={(vehicle) => setSettings({ vehicle })} maxLength={30} />
        <Btn title={t('settings.test')} icon="pulse" kind="secondary" onPress={() => go('STATUS')} />
        <Body sub>{t('onboarding.test.body')}</Body>
      </Card>

      <SectionTitle>{t('settings.notifications')}</SectionTitle>
      <Card>
        {perm && perm !== 'granted' ? (
          <>
            <Body sub>{perm === 'denied' ? t('notif.permission.denied') : t('notif.permission.body')}</Body>
            <Btn title={perm === 'denied' ? t('notif.permission.open') : t('notif.permission.cta')} icon="notifications" onPress={perm === 'denied' ? openSystemSettings : ask} />
          </>
        ) : (
          <Row><Ionicons name="checkmark-circle" size={20} color={th.ok} /><Body>{t('settings.reminders')}: {t('common.on')}</Body></Row>
        )}
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}><Body strong>{t('settings.eveningTime')}</Body></View>
          <TimeField label={t('settings.eveningTime')} value={settings.eveningTime} onChange={(eveningTime) => setSettings({ eveningTime })} />
        </Row>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Body strong>{t('settings.heatNotice')}</Body>
            <Body sub>{t('settings.heatNoticeHelp')}</Body>
          </View>
          <Switch accessibilityLabel={t('settings.heatNotice')} value={settings.heatNotice} onValueChange={(heatNotice) => setSettings({ heatNotice })} trackColor={{ true: th.accent, false: th.line }} thumbColor="#FFFFFF" />
        </Row>
      </Card>

      <SectionTitle>{t('settings.heater')}</SectionTitle>
      <Card>
        <Body strong>{t('settings.defaultPreheat')}</Body>
        <Row style={{ flexWrap: 'wrap' }}>
          {PREHEAT.map((m) => <Chip key={m} wide label={t('common.min', { count: m })} on={settings.defaultPreheat === m} onPress={() => setSettings({ defaultPreheat: m })} />)}
        </Row>
        <Field
          label={`${t('settings.heaterRuntime')} (${t('settings.minutes')})`}
          help={runtimeNum === 0 ? t('settings.runtimeContinuousWarn') : t('settings.heaterRuntimeHelp')}
          value={runtime}
          keyboardType="number-pad"
          maxLength={3}
          onChangeText={(v) => {
            setRuntime(v);
            const n = parseRuntime(v);
            if (n !== null) setSettings({ runtime: n });
          }}
        />
        <Btn
          title={t('settings.runtimeSend')}
          kind="secondary"
          disabled={runtimeNum === null || !isValidPin(settings.pin)}
          onPress={() => go(CMD.timer(settings.pin, runtimeNum ?? 60))}
        />
        <Field label={t('settings.pin')} help={t('settings.pinHelp')} value={settings.pin} keyboardType="number-pad" maxLength={4} onChangeText={(pin) => setSettings({ pin })} />
        <Btn title={t('onboarding.test.ack')} kind="secondary" disabled={!isValidPin(settings.pin)} onPress={() => go(CMD.ack(settings.pin, true))} />
        <Body sub>{t('settings.ackHelp')}</Body>
      </Card>

      <SectionTitle>{t('settings.language')}</SectionTitle>
      <Card>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip wide label={t('settings.languageSystem')} on={settings.lang === 'system'} onPress={() => setSettings({ lang: 'system' })} />
          {LANGS.map((l: Lang) => <Chip key={l} wide label={languageName(l)} on={settings.lang === l} onPress={() => setSettings({ lang: l })} />)}
        </Row>
      </Card>

      <SectionTitle>{t('settings.about')}</SectionTitle>
      <Card>
        <Body strong>{t('app.name')} · {t('settings.version')} {version}</Body>
        <Body sub>{t('settings.privacy')}</Body>
        <Body sub>{t('settings.notAffiliated')}</Body>
        <Body sub>{t('sheet.garageWarning')}</Body>
        {MORE_APPS_URL ? (
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(MORE_APPS_URL)}>
            <Text style={{ color: th.accent, fontSize: 16, fontWeight: '700' }}>{t('settings.moreApps')}</Text>
          </Pressable>
        ) : null}
        <Btn title={t('settings.deleteAll')} kind="ghost" onPress={confirmDelete} />
      </Card>
    </Screen>
  );
}
