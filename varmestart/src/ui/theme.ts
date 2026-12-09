import { useColorScheme } from 'react-native';

const light = {
  bg: '#F6F3EF', card: '#FFFFFF', text: '#1D1B19', sub: '#6E6862', line: '#E7E1DA', chip: '#EFEAE4',
  accent: '#E8590C', onAccent: '#FFFFFF', danger: '#C92A2A', ok: '#2B8A3E', warnBg: '#FFF4E6', okBg: '#EAF7EC',
};
const dark = {
  bg: '#121110', card: '#1D1B19', text: '#F4F0EB', sub: '#A59D95', line: '#2E2B28', chip: '#2A2724',
  accent: '#FF7A2F', onAccent: '#1B0F05', danger: '#FF7B7B', ok: '#5CD16C', warnBg: '#2B2217', okBg: '#16251A',
};
export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);

export const radius = 16;
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };
