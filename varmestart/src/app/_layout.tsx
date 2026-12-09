import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSyncEffects } from '../services/useSync';
import { useNotificationTaps } from '../services/useNotificationTaps';
import { useTheme } from '../ui/theme';

export default function RootLayout() {
  const th = useTheme();
  useSyncEffects();
  useNotificationTaps();
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="send" options={{ presentation: 'modal' }} />
        <Stack.Screen name="setup" options={{ presentation: 'modal' }} />
        <Stack.Screen name="alarm/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
