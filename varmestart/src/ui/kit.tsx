import React from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { radius, space, useTheme } from './theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Screen({ children, scroll = true, padTop = true, style }: { children: React.ReactNode; scroll?: boolean; padTop?: boolean; style?: StyleProp<ViewStyle> }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: padTop ? insets.top + space.m : space.l, paddingBottom: insets.bottom + space.xl, paddingHorizontal: space.l };
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: th.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView contentContainerStyle={[pad, { gap: space.m }, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, gap: space.m }, pad, style]}>{children}</View>
      )}
    </KeyboardAvoidingView>
  );
}

export function Title({ children, sub }: { children: React.ReactNode; sub?: string }) {
  const th = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" style={{ color: th.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.5 }}>{children}</Text>
      {sub ? <Text style={{ color: th.sub, fontSize: 15 }}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, tone, style }: { children: React.ReactNode; tone?: 'warn' | 'ok'; style?: StyleProp<ViewStyle> }) {
  const th = useTheme();
  const bg = tone === 'warn' ? th.warnBg : tone === 'ok' ? th.okBg : th.card;
  return <View style={[{ backgroundColor: bg, borderRadius: radius, padding: space.l, gap: space.s, borderWidth: StyleSheet.hairlineWidth, borderColor: th.line }, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const th = useTheme();
  return <Text style={{ color: th.sub, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: space.s }}>{children}</Text>;
}

export function Body({ children, sub, strong, style, selectable }: { children: React.ReactNode; sub?: boolean; strong?: boolean; style?: StyleProp<any>; selectable?: boolean }) {
  const th = useTheme();
  return <Text selectable={selectable} style={[{ color: sub ? th.sub : th.text, fontSize: sub ? 14 : 16, fontWeight: strong ? '700' : '400', lineHeight: sub ? 20 : 22 }, style]}>{children}</Text>;
}

export function Btn({ title, onPress, kind = 'primary', icon, disabled, busy, style, big }: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger' | 'ghost'; icon?: IconName; disabled?: boolean; busy?: boolean; style?: StyleProp<ViewStyle>; big?: boolean;
}) {
  const th = useTheme();
  const bg = kind === 'primary' ? th.accent : kind === 'danger' ? th.danger : kind === 'secondary' ? th.chip : 'transparent';
  const fg = kind === 'primary' ? th.onAccent : kind === 'danger' ? '#FFFFFF' : kind === 'ghost' ? th.accent : th.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        { backgroundColor: bg, borderRadius: radius, minHeight: big ? 64 : 48, paddingHorizontal: kind === 'ghost' ? space.s : space.l, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.s, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={big ? 26 : 20} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: big ? 20 : 16, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, wide, flex }: { label: string; on: boolean; onPress: () => void; wide?: boolean; flex?: boolean }) {
  const th = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ backgroundColor: on ? th.accent : th.chip, borderRadius: 999, minWidth: flex ? 0 : wide ? 56 : 42, flex: flex ? 1 : undefined, height: 44, paddingHorizontal: wide ? 14 : 0, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ color: on ? th.onAccent : th.text, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ text, tone = 'neutral', icon }: { text: string; tone?: 'neutral' | 'on' | 'warn' | 'off'; icon?: IconName }) {
  const th = useTheme();
  const bg = tone === 'on' ? th.accent : tone === 'warn' ? th.warnBg : th.chip;
  const fg = tone === 'on' ? th.onAccent : th.text;
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: bg, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}>
      {icon ? <Ionicons name={icon} size={14} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 14, fontWeight: '700' }}>{text}</Text>
    </View>
  );
}

export function Field({ label, help, ...p }: TextInputProps & { label?: string; help?: string }) {
  const th = useTheme();
  return (
    <View style={{ gap: 4 }}>
      {label ? <Text style={{ color: th.sub, fontSize: 13, fontWeight: '600' }}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={th.sub}
        {...p}
        style={[{ backgroundColor: th.chip, color: th.text, borderRadius: 12, paddingHorizontal: space.m, minHeight: 48, fontSize: 17 }, p.style]}
      />
      {help ? <Text style={{ color: th.sub, fontSize: 13, lineHeight: 18 }}>{help}</Text> : null}
    </View>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.m }, style]}>{children}</View>;
}

export { Ionicons };
