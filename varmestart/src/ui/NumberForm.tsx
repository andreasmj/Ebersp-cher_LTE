import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { getLocales } from 'expo-localization';
import { countryList, dialFor, flag, isRegion, toE164 } from '../engine/phone';
import { useT } from '../i18n';
import { useStore } from '../state/store';
import { Body, Btn, Field, Ionicons, Row, Screen, Title } from './kit';
import { useTheme } from './theme';

/** Land + modulens telefonnummer. Eneste obligatoriske oppsett i appen. */
export function NumberForm() {
  const { t, lang } = useT();
  const th = useTheme();
  const { settings, setSettings } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  // Første gang: gjett landet ut fra telefonens region.
  React.useEffect(() => {
    if (settings.national) return;
    const r = getLocales()[0]?.regionCode;
    if (r && isRegion(r) && r !== settings.region) setSettings({ region: r, dial: dialFor(r) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const all = useMemo(() => countryList(lang), [lang]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? all.filter((c) => c.name.toLowerCase().includes(s) || c.dial.includes(s) || c.region.toLowerCase() === s) : all;
  }, [all, q]);
  const current = all.find((c) => c.region === settings.region);
  const e164 = toE164(settings.region, settings.national);

  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }}>
        <Text style={{ color: th.sub, fontSize: 13, fontWeight: '600' }}>{t('settings.country')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('settings.country')}
          onPress={() => setOpen(true)}
          style={{ backgroundColor: th.chip, borderRadius: 12, minHeight: 48, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}
        >
          <Text style={{ fontSize: 22 }}>{flag(settings.region)}</Text>
          <Text style={{ color: th.text, fontSize: 17, flex: 1 }}>{current?.name ?? settings.region}</Text>
          <Text style={{ color: th.sub, fontSize: 17, fontWeight: '700' }}>{settings.dial}</Text>
          <Ionicons name="chevron-down" size={18} color={th.sub} />
        </Pressable>
      </View>
      <Field
        label={t('settings.phone')}
        help={e164 ? `${e164} · ${t('settings.phoneHelp')}` : t('settings.phoneHelp')}
        value={settings.national}
        onChangeText={(national) => setSettings({ national })}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        placeholder="412 34 567"
      />

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <Screen scroll={false}>
          <Title>{t('settings.country')}</Title>
          <Field value={q} onChangeText={setQ} placeholder="🔎" autoFocus={false} autoCorrect={false} />
          <FlatList
            data={list}
            keyExtractor={(c) => c.region}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => { setSettings({ region: item.region, dial: item.dial }); setOpen(false); setQ(''); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
              >
                <Text style={{ fontSize: 24 }}>{flag(item.region)}</Text>
                <Text style={{ color: th.text, fontSize: 17, flex: 1 }}>{item.name}</Text>
                <Text style={{ color: th.sub, fontSize: 16 }}>{item.dial}</Text>
              </Pressable>
            )}
          />
          <Btn title={t('common.close')} kind="secondary" onPress={() => setOpen(false)} />
        </Screen>
      </Modal>
    </View>
  );
}
