import { planQueue } from '../queue';

const now = 1_000;
const oneOff = (id: string, at: number) => ({ id, repeats: false, at });
const repeating = (id: string) => ({ id, repeats: true, at: 0 });

describe('planQueue', () => {
  it('drops past one-off items and keeps repeating ones', () => {
    expect(planQueue([oneOff('past', 500), repeating('daily'), oneOff('soon', 2_000)], now).map((n) => n.id)).toEqual(['daily', 'soon']);
  });

  it('prefers repeating triggers, then the soonest one-off items, within the limit', () => {
    const wanted = [oneOff('late', 9_000), oneOff('early', 3_000), repeating('weekly'), oneOff('mid', 5_000)];
    expect(planQueue(wanted, now, 3).map((n) => n.id)).toEqual(['weekly', 'early', 'mid']);
  });

  it('caps at 64 by default', () => {
    const wanted = Array.from({ length: 100 }, (_, i) => oneOff(`n${i}`, now + i + 1));
    const planned = planQueue(wanted, now);
    expect(planned).toHaveLength(64);
    expect(planned.at(-1)?.id).toBe('n63');
  });
});
