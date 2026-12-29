import { describe, it, expect } from 'vitest';
import { buildSeries, deltaOf } from '../../src/view/components/ProductivityCards.js';

describe('buildSeries', () => {
  it('builds a contiguous 5-day window ending today from local dates', () => {
    const history = {
      '2025-12-29': { radio: 3, dayTotal: 3 },
      '2025-12-31': { radio: 7, dayTotal: 7 },
      '2026-01-02': { radio: 5, dayTotal: 5 },
      _meta: { weights: { radio: 1 } },
    };

    const series = buildSeries(history, 'radio', new Date(2026, 0, 2));

    expect(series).toEqual([
      { date: '2025-12-29', value: 3 },
      { date: '2025-12-30', value: 0 },
      { date: '2025-12-31', value: 7 },
      { date: '2026-01-01', value: 0 },
      { date: '2026-01-02', value: 5 },
    ]);
  });

  it('handles month boundaries and missing history entries', () => {
    const history = {
      '2026-02-28': { freetext: 4 },
      '2026-03-02': { freetext: 2 },
    };

    const series = buildSeries(history, 'freetext', new Date(2026, 2, 2));

    expect(series).toEqual([
      { date: '2026-02-26', value: 0 },
      { date: '2026-02-27', value: 0 },
      { date: '2026-02-28', value: 4 },
      { date: '2026-03-01', value: 0 },
      { date: '2026-03-02', value: 2 },
    ]);
  });

  it('returns zeros for an empty history', () => {
    const series = buildSeries({}, 'dayTotal', new Date(2026, 11, 31));

    expect(series).toHaveLength(5);
    expect(series.every((day) => day.value === 0)).toBe(true);
    expect(series.map((day) => day.date)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
    ]);
  });

  it('supports a custom number of days', () => {
    const series = buildSeries({}, 'dayTotal', new Date(2026, 0, 2), 3);

    expect(series.map((day) => day.date)).toEqual(['2025-12-31', '2026-01-01', '2026-01-02']);
  });
});

describe('deltaOf', () => {
  it('returns an upward delta', () => {
    expect(deltaOf([{ value: 20 }, { value: 30 }])).toEqual({ diff: 10, direction: 'up' });
  });

  it('returns a downward delta as a negative difference', () => {
    expect(deltaOf([{ value: 35 }, { value: 25 }])).toEqual({ diff: -10, direction: 'down' });
  });

  it('returns flat when values are equal', () => {
    expect(deltaOf([{ value: 12 }, { value: 12 }])).toEqual({ diff: 0, direction: 'flat' });
  });

  it('treats a missing previous day as zero', () => {
    expect(deltaOf([{ value: 5 }])).toEqual({ diff: 5, direction: 'up' });
    expect(deltaOf([])).toEqual({ diff: 0, direction: 'flat' });
  });
});
