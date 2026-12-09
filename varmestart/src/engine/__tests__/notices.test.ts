import { planNotices } from '../notices';
import { listOccurrences } from '../schedule';
import type { Alarm, Armed } from '../types';

const at = (iso: string) => new Date(iso).getTime();
const alarm = (p: Partial<Alarm> = {}): Alarm => ({
  id: 'a', name: 'Jobb', depart: '07:00', preheat: 30,
  days: [true, true, true, true, true, false, false], date: null, enabled: true, skipDates: [], ...p,
});

describe('planNotices', () => {
  const now = at('2026-12-06T19:30:00'); // søndag kveld

  it('påminnelse kvelden før og reserve ved starttid, med kommandoen i varselet', () => {
    const occ = listOccurrences([alarm()], null, '21:00', now);
    const [remind, reserve] = planNotices(occ, true, now).filter((n) => n.dateKey === '2026-12-07');
    expect(remind).toMatchObject({ id: 'remind:a:2026-12-07', kind: 'remind', command: 'START0630', at: at('2026-12-06T21:00:00') });
    expect(reserve).toMatchObject({ id: 'reserve:a:2026-12-07', kind: 'reserve', command: 'START', at: at('2026-12-07T06:30:00') });
  });

  it('sendt forekomst får ingen varsler (påminnelse og reserve fjernes)', () => {
    const armed: Armed = { alarmId: 'a', dateKey: '2026-12-07', startAt: at('2026-12-07T06:30:00'), command: 'START0630', sentAt: now };
    const occ = listOccurrences([alarm()], armed, '21:00', now);
    expect(planNotices(occ, true, now).filter((n) => n.dateKey === '2026-12-07')).toEqual([]);
  });

  it('forfalt sendetid gir ingen påminnelse (Hjem viser «Send nå»), men reserven ligger klar', () => {
    const late = at('2026-12-06T22:00:00');
    const occ = listOccurrences([alarm()], null, '21:00', late);
    const n = planNotices(occ, true, late).filter((x) => x.dateKey === '2026-12-07');
    expect(n.map((x) => x.kind)).toEqual(['reserve']);
  });

  it('fornyelsesvarsel dag 13 bare med gjentakende planer, og alltid under iOS-grensen', () => {
    const occ = listOccurrences([alarm({ days: Array(7).fill(true) })], null, '21:00', now);
    const all = planNotices(occ, true, now);
    expect(all.filter((n) => n.kind === 'renew')).toHaveLength(1);
    expect(all.length).toBeLessThan(64);
    expect(planNotices(occ, false, now).some((n) => n.kind === 'renew')).toBe(false);
  });

  it('hoppet-over dag gir ingen varsler', () => {
    const occ = listOccurrences([alarm({ skipDates: ['2026-12-07'] })], null, '21:00', now);
    expect(planNotices(occ, true, now).some((n) => n.dateKey === '2026-12-07')).toBe(false);
  });
});
