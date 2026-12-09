/** Alle tidspunkter lagres som millisekunder siden epoch (JSON-vennlig). */

export type Lang = 'nb' | 'en' | 'de' | 'sv' | 'da' | 'fi' | 'es' | 'fr';
export const LANGS: Lang[] = ['nb', 'en', 'de', 'sv', 'da', 'fi', 'es', 'fr'];

/** En fast dag-plan («alarm»). Ingen dager valgt = én gang, på `date`. */
export interface Alarm {
  id: string;
  name: string;
  /** Avreise, «HH:MM». */
  depart: string;
  /** Minutter varmeren skal gå før avreise. */
  preheat: number;
  /** Mandag først: [man, tir, ons, tor, fre, lør, søn]. */
  days: boolean[];
  /** Kun for én-gangs-planer: «YYYY-MM-DD» for avreisedagen. */
  date: string | null;
  enabled: boolean;
  /** Avreisedatoer («YYYY-MM-DD») som er hoppet over. */
  skipDates: string[];
}

/** Modulen har ett forhåndsprogrammert slot. Dette er den sendte STARThhmm. */
export interface Armed {
  alarmId: string;
  dateKey: string;
  startAt: number;
  command: string;
  sentAt: number;
}

export interface Occurrence {
  alarmId: string;
  name: string;
  repeat: boolean;
  /** Avreisedagen, «YYYY-MM-DD». */
  dateKey: string;
  departAt: number;
  startAt: number;
  /** Når kommandoen bør sendes (kvelden før), eller sendt-tidspunktet. */
  sendAt: number;
  command: string;
  sent: boolean;
}

export interface Settings {
  /** ISO-landkode, f.eks. «NO». */
  region: string;
  /** Landkode med pluss, f.eks. «+47». */
  dial: string;
  /** Nummeret slik brukeren skrev det. */
  national: string;
  vehicle: string;
  /** «HH:MM»: når påminnelsen kommer kvelden før. */
  eveningTime: string;
  defaultPreheat: number;
  /** Kjøretid i modulen (TIMER1), 0 = kontinuerlig. */
  runtime: number;
  pin: string;
  lang: Lang | 'system';
  /** Varsel om at varmeren har startet. */
  heatNotice: boolean;
}

export type LogResult = 'sent' | 'unknown' | 'cancelled';
export interface LogEntry {
  at: number;
  command: string;
  result: LogResult;
}

export type HeaterStatus =
  | { kind: 'unknown' }
  | { kind: 'off'; at: number }
  | { kind: 'scheduled'; startAt: number }
  | { kind: 'on'; since: number; until: number | null };
