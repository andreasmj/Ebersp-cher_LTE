import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useT } from '../../i18n';
import { useTheme } from '../../ui/theme';

export default function TabsLayout() {
  const { t } = useT();
  const th = useTheme();
  const icon = (name: React.ComponentProps<typeof Ionicons>['name']) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} size={size} color={color} />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: th.accent,
        tabBarInactiveTintColor: th.sub,
        tabBarStyle: { backgroundColor: th.card, borderTopColor: th.line },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600', lineHeight: 16 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home'), tabBarIcon: icon('flame') }} />
      <Tabs.Screen name="days" options={{ title: t('nav.schedules'), tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="settings" options={{ title: t('nav.settings'), tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
