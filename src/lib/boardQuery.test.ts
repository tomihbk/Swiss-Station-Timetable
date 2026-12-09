import { fromSearchParams, toSearchParams } from './boardQuery';

describe('board query <-> URL', () => {
  it('round-trips', () => {
    const p = { stop: '8507000', name: 'Bern', type: 'arrival' as const, limit: 20, time: '2026-12-09T18:30' };
    expect(fromSearchParams(toSearchParams(p))).toEqual(p);
  });

  it('returns null without a stop', () => {
    expect(fromSearchParams(new URLSearchParams('type=departure'))).toBeNull();
  });

  it('sanitises bad values', () => {
    expect(fromSearchParams(new URLSearchParams('stop=1&type=x&limit=999&time=garbage'))).toEqual({
      stop: '1',
      type: 'departure',
      limit: 10,
      name: undefined,
      time: undefined,
    });
  });
});
