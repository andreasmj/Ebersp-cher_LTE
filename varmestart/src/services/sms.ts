import * as SMS from 'expo-sms';
import { Platform } from 'react-native';

export type ComposeResult = 'sent' | 'cancelled' | 'unknown' | 'unavailable';

/**
 * Åpner meldingsappen med mottaker og tekst ferdig utfylt. Brukeren trykker Send selv:
 * iOS og Google Play lar ikke apper sende SMS i bakgrunnen. Android gir aldri svar («unknown»).
 */
export async function composeSms(number: string, body: string): Promise<ComposeResult> {
  try {
    if (!(await SMS.isAvailableAsync())) return 'unavailable';
    const { result } = await SMS.sendSMSAsync([number], body);
    return result;
  } catch {
    return 'unavailable';
  }
}

/** Reserve: sms:-lenke (virker også uten expo-sms). */
export const smsUrl = (number: string, body: string) =>
  `sms:${number}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(body)}`;
