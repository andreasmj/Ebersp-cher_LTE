import React from 'react';
import { useTheme } from './theme';

export const toHM = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export function TimeField({ value, onChange, label }: { value: string; onChange: (hm: string) => void; label: string }) {
  const th = useTheme();
  return React.createElement('input', {
    type: 'time',
    value,
    'aria-label': label,
    onChange: (e: any) => e.target.value && onChange(e.target.value),
    style: { background: th.chip, color: th.text, border: 0, borderRadius: 12, padding: '0 16px', height: 48, fontSize: 22, fontWeight: 700, fontFamily: 'system-ui, -apple-system, sans-serif' },
  });
}
