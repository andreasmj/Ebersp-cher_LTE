import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';

export const digits = (s: string) => s.replace(/\D/g, '');

export function dialFor(region: string): string {
  try {
    return '+' + getCountryCallingCode(region as CountryCode);
  } catch {
    return '+47';
  }
}

export function isRegion(r: string): boolean {
  return (getCountries() as string[]).includes(r);
}

/**
 * Samler landkode og nummer til E.164. Tåler mellomrom, bindestreker, ledende 0 (nasjonalt prefiks),
 * «00»-prefiks og at brukeren har skrevet hele nummeret med pluss.
 */
export function toE164(region: string, national: string): string {
  const raw = national.trim();
  if (!digits(raw)) return '';
  const parsed = raw.startsWith('+')
    ? parsePhoneNumberFromString(raw)
    : raw.startsWith('00')
      ? parsePhoneNumberFromString('+' + raw.slice(2))
      : parsePhoneNumberFromString(raw, region as CountryCode);
  if (parsed) return parsed.number;
  if (raw.startsWith('+')) return '+' + digits(raw);
  return dialFor(region) + digits(raw).replace(/^0+/, '');
}

/** Minst seks sifre, ellers er det ikke et nummer. */
export const hasNumber = (national: string) => digits(national).length >= 6;

export function countryName(region: string, lang: string): string {
  try {
    const dn = new (Intl as any).DisplayNames([lang], { type: 'region' });
    return dn.of(region) || region;
  } catch {
    return region;
  }
}

export function countryList(lang: string): { region: string; name: string; dial: string }[] {
  return (getCountries() as string[])
    .map((region) => ({ region, name: countryName(region, lang), dial: dialFor(region) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}

export function flag(region: string): string {
  if (!/^[A-Z]{2}$/.test(region)) return '';
  return String.fromCodePoint(...[...region].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
