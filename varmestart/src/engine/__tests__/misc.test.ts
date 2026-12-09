import { CMD, isStartAt, isValidPin, parseRuntime } from '../commands';
import { digits, dialFor, flag, hasNumber, toE164 } from '../phone';
import { heaterStatus } from '../status';
import { hhmm, MIN } from '../time';
import type { Armed } from '../types';

const at = (iso: string) => new Date(iso).getTime();

describe('kommandoer', () => {
  it('bygger kommandoene fra manualen', () => {
    expect(CMD.startAt(at('2026-12-07T06:30:00'))).toBe('START0630');
    expect(CMD.timer('1234', 30)).toBe('1234TIMER1:030');
    expect(CMD.timer('1234', 0)).toBe('1234TIMER1:000');
    expect(CMD.ack('1234', true)).toBe('1234ASPONSE:ON');
    expect(isStartAt('START0630')).toBe(true);
    expect(isStartAt('START')).toBe(false);
    expect(hhmm(at('2026-12-07T00:05:00'))).toBe('0005');
  });
  it('validerer kjøretid og PIN', () => {
    expect(parseRuntime('60')).toBe(60);
    expect(parseRuntime('0')).toBe(0);
    expect(parseRuntime('1000')).toBeNull();
    expect(parseRuntime('ab')).toBeNull();
    expect(isValidPin('1234')).toBe(true);
    expect(isValidPin('123')).toBe(false);
  });
});

describe('telefonnummer', () => {
  it('norsk nummer med mellomrom', () => expect(toE164('NO', '412 34 567')).toBe('+4741234567'));
  it('hele nummeret med pluss', () => expect(toE164('NO', '+47 412 34 567')).toBe('+4741234567'));
  it('00-prefiks', () => expect(toE164('NO', '0047 41234567')).toBe('+4741234567'));
  it('ledende 0 fjernes (Storbritannia)', () => expect(toE164('GB', '07911 123456')).toBe('+447911123456'));
  it('tomt gir tomt', () => expect(toE164('NO', '  ')).toBe(''));
  it('landkoder og flagg', () => {
    expect(dialFor('NO')).toBe('+47');
    expect(dialFor('DE')).toBe('+49');
    expect(flag('NO')).toBe('🇳🇴');
    expect(digits('+47 41-23')).toBe('474123');
    expect(hasNumber('12345')).toBe(false);
    expect(hasNumber('123456')).toBe(true);
  });
});

describe('varmerstatus (antatt)', () => {
  const now = at('2026-12-07T06:45:00');
  const armed = (startAt: number): Armed => ({ alarmId: 'a', dateKey: '2026-12-07', startAt, command: 'X', sentAt: startAt - 9 * 60 * MIN });
  it('ukjent uten historikk', () => expect(heaterStatus(null, null, null, 60, now)).toEqual({ kind: 'unknown' }));
  it('planlagt før starttid', () => {
    expect(heaterStatus(armed(at('2026-12-07T07:00:00')), null, null, 60, now)).toEqual({ kind: 'scheduled', startAt: at('2026-12-07T07:00:00') });
  });
  it('på etter starttid, til kjøretiden er over', () => {
    const s = heaterStatus(armed(at('2026-12-07T06:30:00')), null, null, 60, now);
    expect(s).toEqual({ kind: 'on', since: at('2026-12-07T06:30:00'), until: at('2026-12-07T07:30:00') });
    expect(heaterStatus(armed(at('2026-12-07T06:30:00')), null, null, 60, at('2026-12-07T07:31:00')).kind).toBe('unknown');
  });
  it('manuell START', () => {
    const s = heaterStatus(null, { command: 'START', at: at('2026-12-07T06:40:00') }, null, 30, now);
    expect(s).toEqual({ kind: 'on', since: at('2026-12-07T06:40:00'), until: at('2026-12-07T07:10:00') });
  });
  it('kontinuerlig drift har ingen sluttid', () => {
    const s = heaterStatus(null, { command: 'START', at: at('2026-12-07T06:40:00') }, null, 0, now);
    expect(s).toEqual({ kind: 'on', since: at('2026-12-07T06:40:00'), until: null });
  });
  it('STOP etter start gir av', () => {
    const s = heaterStatus(null, { command: 'START', at: at('2026-12-07T06:40:00') }, { command: 'STOP', at: at('2026-12-07T06:44:00') }, 60, now);
    expect(s).toEqual({ kind: 'off', at: at('2026-12-07T06:44:00') });
  });
});
