jest.mock('../../state/storage', () => ({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } }));
import { startFromCommand, useStore, DEFAULT_SETTINGS } from '../../state/store';
import type { Alarm } from '../types';

const at = (iso: string) => new Date(iso).getTime();
const alarm = (p: Partial<Alarm> = {}): Alarm => ({
  id: 'a', name: 'Jobb', depart: '07:00', preheat: 30,
  days: [true, true, true, true, true, false, false], date: null, enabled: true, skipDates: [], ...p,
});

beforeEach(() => useStore.getState().reset());

describe('store.commit', () => {
  it('STARThhmm armerer sloten med forekomstens dato', () => {
    useStore.getState().saveAlarm(alarm());
    const startAt = at('2026-12-07T06:30:00');
    useStore.getState().commit({ command: 'START0630', result: 'sent', alarmId: 'a', dateKey: '2026-12-07', startAt, now: at('2026-12-06T21:01:00') });
    expect(useStore.getState().armed).toEqual({ alarmId: 'a', dateKey: '2026-12-07', startAt, command: 'START0630', sentAt: at('2026-12-06T21:01:00') });
  });

  it('avbrutt sending armerer ikke, men logges', () => {
    useStore.getState().commit({ command: 'START0630', result: 'cancelled', now: at('2026-12-06T21:01:00') });
    expect(useStore.getState().armed).toBeNull();
    expect(useStore.getState().log[0]).toMatchObject({ command: 'START0630', result: 'cancelled' });
  });

  it('STOP sletter den armerte starten og hopper over den dagen', () => {
    useStore.getState().saveAlarm(alarm());
    useStore.getState().commit({ command: 'START0630', result: 'sent', alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), now: at('2026-12-06T21:01:00') });
    useStore.getState().commit({ command: 'STOP', result: 'sent', now: at('2026-12-06T21:05:00') });
    const s = useStore.getState();
    expect(s.armed).toBeNull();
    expect(s.alarms[0].skipDates).toEqual(['2026-12-07']);
    expect(s.lastStop?.at).toBe(at('2026-12-06T21:05:00'));
  });

  it('START registrerer manuell start uten å røre armert start', () => {
    useStore.getState().commit({ command: 'START0630', result: 'sent', alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), now: at('2026-12-06T21:01:00') });
    useStore.getState().commit({ command: 'START', result: 'sent', now: at('2026-12-06T22:00:00') });
    expect(useStore.getState().armed?.command).toBe('START0630');
    expect(useStore.getState().lastStart?.at).toBe(at('2026-12-06T22:00:00'));
  });

  it('STATUS og TEMP bare logges', () => {
    useStore.getState().commit({ command: 'STATUS', result: 'sent', now: 1 });
    expect(useStore.getState().log).toHaveLength(1);
    expect(useStore.getState().armed).toBeNull();
  });

  it('loggen er begrenset til 30 hendelser', () => {
    for (let i = 0; i < 40; i++) useStore.getState().commit({ command: 'TEMP', result: 'sent', now: i });
    expect(useStore.getState().log).toHaveLength(30);
  });
});

describe('startFromCommand / prune', () => {
  it('i dag hvis klokkeslettet ikke har gått, ellers i morgen', () => {
    expect(startFromCommand('START0630', at('2026-12-06T21:00:00'))).toBe(at('2026-12-07T06:30:00'));
    expect(startFromCommand('START2200', at('2026-12-06T21:00:00'))).toBe(at('2026-12-06T22:00:00'));
  });

  it('prune fjerner gamle én-gangs-planer og utløpte hopp-over-datoer', () => {
    const s = useStore.getState();
    s.saveAlarm(alarm({ id: 'old', days: Array(7).fill(false), date: '2026-12-01' }));
    s.saveAlarm(alarm({ id: 'keep', skipDates: ['2026-12-01', '2026-12-09'] }));
    s.prune(at('2026-12-06T12:00:00'));
    const ids = useStore.getState().alarms.map((a) => a.id);
    expect(ids).toEqual(['keep']);
    expect(useStore.getState().alarms[0].skipDates).toEqual(['2026-12-09']);
  });

  it('prune nuller armert start som er ferdig kjørt', () => {
    useStore.getState().commit({ command: 'START0630', result: 'sent', alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), now: at('2026-12-06T21:00:00') });
    useStore.getState().prune(at('2026-12-07T08:00:00')); // 06:30 + 60 min < 08:00
    expect(useStore.getState().armed).toBeNull();
  });

  it('standardinnstillinger', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ eveningTime: '21:00', runtime: 60, pin: '1234', heatNotice: true });
  });
});
