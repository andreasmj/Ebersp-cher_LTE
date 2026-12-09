import React from 'react';
import { hasNumber } from '../engine/phone';
import { useT } from '../i18n';
import { useStore } from '../state/store';
import { Body, Btn, Card, Screen, Title } from '../ui/kit';
import { NumberForm } from '../ui/NumberForm';
import { closeModal } from '../ui/nav';

export default function Setup() {
  const { t } = useT();
  const national = useStore((s) => s.settings.national);
  return (
    <Screen padTop={false}>
      <Title sub={t('app.tagline')}>{t('onboarding.number.title')}</Title>
      <Body sub>{t('home.noNumber.body')}</Body>
      <Card>
        <NumberForm />
        <Body sub>{t('onboarding.number.secret')}</Body>
      </Card>
      <Btn title={t('onboarding.next')} icon="arrow-forward" disabled={!hasNumber(national)} onPress={closeModal} />
    </Screen>
  );
}
