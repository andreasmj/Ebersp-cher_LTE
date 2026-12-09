import { eveningBefore, listOccurrences, nextDateFor, sendTimeFor, startFor, WINDOW_MS } from '../schedule';
import { atTime, dateKey, fmtHM, hhmm, MIN } from '../time';
import type { Alarm, Armed } from '../types';

// Testene kjører i Europe/Oslo (se package.json), så sommertid er med.
const at = (iso: string) => new Date(iso).getTime(); // lokal tid, uten Z
const alarm = (p: Partial<Alarm> = {}): Alarm => ({
  id: 'a', name: 'Jobb', depart: '07:00', preheat: 30,
  days: [true, true, true, true, true, false, false], date: null, enabled: true, skipDates: [], ...p,
});

describe('eveningBefore', () => {
  it('starter 06:30 → kvelden før 21:00', () => {
    expect(fmtHM(eveningBefore(at('2026-12-07T06:30:00'), '21:00'))).toBe('21:00');
    expect(dateKey(eveningBefore(at('2026-12-07T06:30:00'), '21:00'))).toBe('2026-12-06');
  });
  it('starter 22:30 → samme dag 21:00', () => {
    expect(dateKey(eveningBefore(at('2026-12-07T22:30:00'), '21:00'))).toBe('2026-12-07');
  });
  it('starter nøyaktig 21:00 → dagen før', () => {
    expect(dateKey(eveningBefore(at('2026-12-07T21:00:00'), '21:00'))).toBe('2026-12-06');
  });
});

describe('sendTimeFor', () => {
  const now = at('2026-12-06T12:00:00');
  it('kvelden før', () => {
    expect(sendTimeFor(at('2026-12-07T06:30:00'), '21:00', now, null)).toBe(at('2026-12-06T21:00:00'));
  });
  it('aldri mer enn 23 t 30 før start', () => {
    const start = at('2026-12-07T03:59:00');
    expect(sendTimeFor(start, '04:00', at('2026-12-05T12:00:00'), null)).toBe(start - WINDOW_MS);
  });
  it('aldri i fortiden', () => {
    expect(sendTimeFor(at('2026-12-06T13:00:00'), '21:00', now, null)).toBe(now);
  });
  it('venter på forrige start (modulen har ett slot)', () => {
    const prev = at('2026-12-06T21:30:00');
    expect(sendTimeFor(at('2026-12-07T06:30:00'), '21:00', now, prev)).toBe(prev + MIN);
  });
});

describe('listOccurrences', () => {
  const sunEvening = at('2026-12-06T20:00:00'); // søndag
  it('hverdags-plan: første forekomst mandag 06:30, sendes søndag 21:00', () => {
    const [o] = listOccurrences([alarm()], null, '21:00', sunEvening);
    expect(o.dateKey).toBe('2026-12-07');
    expect(hhmm(o.startAt)).toBe('0630');
    expect(o.command).toBe('START0630');
    expect(o.sendAt).toBe(at('2026-12-06T21:00:00'));
    expect(o.sent).toBe(false);
  });
  it('holder seg innenfor 14 dager og hopper over helg', () => {
    const list = listOccurrences([alarm()], null, '21:00', sunEvening);
    expect(list.length).toBe(10);
    expect(list.every((o) => ![5, 6].includes((new Date(o.departAt).getDay() + 6) % 7))).toBe(true);
  });
  it('avslått plan gir ingen forekomster', () => {
    expect(listOccurrences([alarm({ enabled: false })], null, '21:00', sunEvening)).toEqual([]);
  });
  it('hopp over fjerner bare den datoen', () => {
    const list = listOccurrences([alarm({ skipDates: ['2026-12-07'] })], null, '21:00', sunEvening);
    expect(list[0].dateKey).toBe('2026-12-08');
  });
  it('starttid i fortiden hoppes over (i dag etter 06:30)', () => {
    const mon0700 = at('2026-12-07T07:00:00');
    const [o] = listOccurrences([alarm()], null, '21:00', mon0700);
    expect(o.dateKey).toBe('2026-12-08');
  });
  it('én-gangs-plan: bare på sin dato, og slår ukeplanen samme dag', () => {
    const once = alarm({ id: 'b', name: 'Lege', days: Array(7).fill(false), date: '2026-12-08', depart: '08:00', preheat: 20 });
    const list = listOccurrences([alarm(), once], null, '21:00', sunEvening);
    const tue = list.find((o) => o.dateKey === '2026-12-08')!;
    expect(tue.alarmId).toBe('b');
    expect(tue.command).toBe('START0740');
    expect(list.filter((o) => o.dateKey === '2026-12-08').length).toBe(1);
  });
  it('plan etter midnatt: avreise 00:15 tirsdag starter 23:45 mandag og sendes mandag 21:00', () => {
    const night = alarm({ depart: '00:15', preheat: 30, days: [false, true, false, false, false, false, false] });
    const [o] = listOccurrences([night], null, '21:00', at('2026-12-07T12:00:00'));
    expect(o.dateKey).toBe('2026-12-08');
    expect(o.command).toBe('START2345');
    expect(o.sendAt).toBe(at('2026-12-07T21:00:00'));
  });
  it('ett-slot: andre start holdes tilbake til den første har gått', () => {
    const late = alarm({ id: 'l', name: 'Kveld', depart: '22:00', preheat: 30, days: [true, false, false, false, false, false, false] }); // start man 21:30
    const early = alarm({ id: 'e', name: 'Tidlig', depart: '07:00', preheat: 30, days: [false, true, false, false, false, false, false] }); // start tir 06:30
    const list = listOccurrences([late, early], null, '21:00', at('2026-12-07T08:00:00'));
    const tue = list.find((o) => o.alarmId === 'e')!;
    expect(tue.sendAt).toBe(at('2026-12-07T21:31:00'));
  });
  it('sendt forekomst beholder kommando og blir «sendt»', () => {
    const armed: Armed = { alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), command: 'START0630', sentAt: at('2026-12-06T21:02:00') };
    const [o] = listOccurrences([alarm()], armed, '21:00', at('2026-12-06T22:00:00'));
    expect(o.sent).toBe(true);
    expect(o.sendAt).toBe(armed.sentAt);
  });
  it('sendt forekomst som har startet er utført', () => {
    const armed: Armed = { alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), command: 'START0630', sentAt: at('2026-12-06T21:02:00') };
    const [o] = listOccurrences([alarm()], armed, '21:00', at('2026-12-07T06:45:00'));
    expect(o.dateKey).toBe('2026-12-08');
  });
  it('sommertid: søndag 25. oktober 2026 (klokken stilles tilbake)', () => {
    const now = at('2026-10-25T20:00:00');
    const [o] = listOccurrences([alarm()], null, '21:00', now);
    expect(o.dateKey).toBe('2026-10-26');
    expect(o.command).toBe('START0630');
    expect(fmtHM(o.startAt)).toBe('06:30');
  });
});

describe('nextDateFor / startFor', () => {
  it('i dag hvis starten ikke har gått, ellers i morgen', () => {
    expect(nextDateFor('07:00', 30, at('2026-12-07T05:00:00'))).toBe('2026-12-07');
    expect(nextDateFor('07:00', 30, at('2026-12-07T06:45:00'))).toBe('2026-12-08');
  });
  it('startFor trekker fra forvarming', () => {
    expect(startFor(atTime(at('2026-12-07T00:00:00'), '07:00'), 30)).toBe(at('2026-12-07T06:30:00'));
  });
});
