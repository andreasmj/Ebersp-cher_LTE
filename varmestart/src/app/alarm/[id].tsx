import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { nextDateFor, startFor } from '../../engine/schedule';
import { atTime, fmtHM } from '../../engine/time';
import type { Alarm } from '../../engine/types';
import { useT } from '../../i18n';
import { useStore } from '../../state/store';
import { Body, Btn, Card, Chip, Field, Row, Screen, SectionTitle, Title } from '../../ui/kit';
import { TimeField } from '../../ui/TimeField';
import { dayLetter, uid } from '../../ui/format';
import { closeModal } from '../../ui/nav';

const PREHEAT = [10, 15, 20, 30, 45, 60];

export default function AlarmEditor() {
  const { t } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alarms, settings, saveAlarm, removeAlarm, unskip } = useStore();
  const existing = alarms.find((a) => a.id === id);
  const [draft, setDraft] = useState<Alarm>(
    existing ?? {
      id: uid(), name: '', depart: '07:00', preheat: settings.defaultPreheat,
      days: [true, true, true, true, true, false, false], date: null, enabled: true, skipDates: [],
    },
  );
  const set = (p: Partial<Alarm>) => setDraft((d) => ({ ...d, ...p }));
  const repeats = draft.days.some(Boolean);
  const start = fmtHM(startFor(atTime(Date.now(), draft.depart), draft.preheat));

  const save = () => {
    const date = repeats ? null : nextDateFor(draft.depart, draft.preheat, Date.now());
    saveAlarm({ ...draft, name: draft.name.trim(), date, enabled: true });
    closeModal();
  };

  return (
    <Screen padTop={false}>
      <Title>{existing ? t('sched.edit') : t('sched.new')}</Title>

      <Card>
        <Body sub>{t('sched.departure')}</Body>
        <View style={{ alignItems: 'flex-start' }}>
          <TimeField label={t('sched.departure')} value={draft.depart} onChange={(depart) => set({ depart })} />
        </View>
        <Body sub>{t('sched.heaterStarts', { time: start })}</Body>
      </Card>

      <SectionTitle>{t('sched.days')}</SectionTitle>
      <Row style={{ gap: 6 }}>
        {draft.days.map((on, i) => (
          <Chip key={i} flex label={dayLetter(i, t)} on={on} onPress={() => set({ days: draft.days.map((d, j) => (j === i ? !d : d)) })} />
        ))}
      </Row>
      {!repeats ? <Body sub>{t('sched.onceHelp')}</Body> : null}

      <SectionTitle>{t('sched.preheat')}</SectionTitle>
      <Row style={{ flexWrap: 'wrap' }}>
        {PREHEAT.map((m) => (
          <Chip key={m} wide label={t('common.min', { count: m })} on={draft.preheat === m} onPress={() => set({ preheat: m })} />
        ))}
      </Row>

      <Field label={t('sched.name')} placeholder={t('sched.namePlaceholder')} value={draft.name} onChangeText={(name) => set({ name })} maxLength={30} />

      {existing && draft.skipDates.length > 0 ? (
        <Card>
          <Body strong>{t('sched.skipped')}</Body>
          {draft.skipDates.map((k) => (
            <Row key={k} style={{ justifyContent: 'space-between' }}>
              <Body>{k}</Body>
              <Btn title={t('sched.undoSkip')} kind="ghost" onPress={() => { unskip(draft.id, k); set({ skipDates: draft.skipDates.filter((x) => x !== k) }); }} />
            </Row>
          ))}
        </Card>
      ) : null}

      <Btn title={t('sched.save')} icon="checkmark" onPress={save} />
      {existing ? (
        <Btn title={t('sched.delete')} kind="danger" icon="trash" onPress={() => { removeAlarm(draft.id); closeModal(); }} />
      ) : null}
      <Btn title={t('common.close')} kind="ghost" onPress={closeModal} />
    </Screen>
  );
}
