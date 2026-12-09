import React from 'react';
import { Platform, Pressable, Text } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { parseHM, pad2 } from '../engine/time';
import { useTheme } from './theme';

export const toHM = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

export function TimeField({ value, onChange, label }: { value: string; onChange: (hm: string) => void; label: string }) {
  const th = useTheme();
  const [h, m] = parseHM(value);
  const date = new Date();
  date.setHours(h, m, 0, 0);

  if (Platform.OS === 'android') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() =>
          DateTimePickerAndroid.open({ value: date, mode: 'time', is24Hour: true, onChange: (e, d) => e.type === 'set' && d && onChange(toHM(d)) })
        }
        style={{ backgroundColor: th.chip, borderRadius: 12, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' }}
      >
        <Text style={{ color: th.text, fontSize: 22, fontWeight: '700' }}>{value}</Text>
      </Pressable>
    );
  }
  return (
    <DateTimePicker accessibilityLabel={label} value={date} mode="time" display="compact" onChange={(_e, d) => d && onChange(toHM(d))} />
  );
}
