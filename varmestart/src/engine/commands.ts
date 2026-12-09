import { hhmm, pad3 } from './time';

/** SMS-kommandoene til Eberspächer EasyStart GSM (manual 11/2015, målt på enhet). */
export const CMD = {
  start: 'START',
  stop: 'STOP',
  status: 'STATUS',
  temp: 'TEMP',
  startAt: (startAt: number) => 'START' + hhmm(startAt),
  /** Kjøretid i minutter, 001–999, 000 = kontinuerlig. */
  timer: (pin: string, minutes: number) => `${pin}TIMER1:${pad3(minutes)}`,
  /** Kvittering (svar på START og STOP) av/på. Heter ASPONSE i modulen. */
  ack: (pin: string, on: boolean) => `${pin}ASPONSE:${on ? 'ON' : 'OFF'}`,
};

export const isStartAt = (c: string) => /^START\d{4}$/.test(c);

export function parseRuntime(input: string): number | null {
  if (!/^\d{1,3}$/.test(input.trim())) return null;
  return Number(input);
}

export const isValidPin = (p: string) => /^\d{4}$/.test(p);
