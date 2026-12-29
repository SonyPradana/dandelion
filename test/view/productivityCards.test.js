/* oxlint-disable new-cap */
import { describe, it, expect } from 'vitest';
import {
  buildSeries,
  deltaOf,
  CategoryCard,
  TotalCard,
} from '../../src/view/components/ProductivityCards.js';

function day(date, value) {
  return { date, value };
}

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

const SAMPLE_SERIES = [
  day('2026-12-25', 20),
  day('2026-12-26', 32),
  day('2026-12-27', 18),
  day('2026-12-28', 25),
  day('2026-12-29', 35),
];

describe('CategoryCard', () => {
  it('renders five dated bars, values, delta, and an accessible label', () => {
    const card = CategoryCard({
      id: 'radio',
      title: 'Radio',
      series: SAMPLE_SERIES,
      allTime: 330,
    });

    expect(card.tagName).toBe('ARTICLE');
    expect(card.dataset.category).toBe('radio');
    expect(card.querySelector('h4').textContent).toBe('Radio');
    expect(card.querySelector('.prod-card-value').textContent).toBe('35');
    expect(card.querySelector('.prod-card-alltime').textContent).toBe('total 330');
    expect(card.querySelector('.prod-card-delta-pill').textContent).toBe('▲ 10');
    expect(
      card.querySelector('.prod-card-delta-pill').classList.contains('prod-card-delta-up'),
    ).toBe(true);

    const bars = card.querySelectorAll('.prod-card-bar');
    expect(bars).toHaveLength(5);
    expect([...card.querySelectorAll('.prod-card-bar-date')].map((el) => el.textContent)).toEqual([
      '25',
      '26',
      '27',
      '28',
      '29',
    ]);
    expect([...bars].map((bar) => bar.style.height)).toEqual([
      '30px',
      '48px',
      '27px',
      '37px',
      '52px',
    ]);
    expect(bars[4].classList.contains('is-today')).toBe(true);
    expect(bars[0].classList.contains('is-today')).toBe(false);

    const chart = card.querySelector('.prod-card-bars');
    expect(chart.getAttribute('role')).toBe('img');
    expect(chart.getAttribute('aria-label')).toBe('Radio, 5 hari terakhir: 20, 32, 18, 25, 35');

    const icon = card.querySelector('svg');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('path').getAttribute('d')).toContain('M4 9h16v11H4z');
  });

  it('shows downward and flat deltas with direction markers', () => {
    const down = CategoryCard({
      id: 'formZen',
      title: 'Zen',
      series: [day('2026-12-27', 10), day('2026-12-28', 35), day('2026-12-29', 25)],
      allTime: 100,
    });
    const downPill = down.querySelector('.prod-card-delta-pill');
    expect(downPill.textContent).toBe('▼ 10');
    expect(downPill.classList.contains('prod-card-delta-down')).toBe(true);

    const flat = CategoryCard({
      id: 'registerForm',
      title: 'Register',
      series: [day('2026-12-28', 5), day('2026-12-29', 5)],
      allTime: 0,
    });
    const flatPill = flat.querySelector('.prod-card-delta-pill');
    expect(flatPill.textContent).toBe('= 0');
    expect(flatPill.classList.contains('prod-card-delta-flat')).toBe(true);
  });

  it('renders zero values with the minimum bar height and no division error', () => {
    const card = CategoryCard({
      id: 'dropdown',
      title: 'Dropdown',
      series: SAMPLE_SERIES.map((item) => day(item.date, 0)),
      allTime: 0,
    });

    const bars = [...card.querySelectorAll('.prod-card-bar')];
    expect(bars.map((bar) => bar.style.height)).toEqual(['4px', '4px', '4px', '4px', '4px']);
    expect(card.querySelector('.prod-card-value').textContent).toBe('0');
    expect(card.querySelector('.prod-card-delta-pill').textContent).toBe('= 0');
    expect(card.querySelector('.prod-card-bars').getAttribute('aria-label')).toBe(
      'Dropdown, 5 hari terakhir: 0, 0, 0, 0, 0',
    );
  });
});

describe('TotalCard', () => {
  it('renders total points, comparison text, and five bars', () => {
    const card = TotalCard({ series: SAMPLE_SERIES });

    expect(card.querySelector('h4').textContent).toBe('Total hari ini');
    expect(card.querySelector('.prod-card-total-number').textContent).toBe('35');
    expect(card.querySelector('.prod-card-total-unit').textContent).toBe('poin');
    expect(card.querySelector('.prod-card-total .prod-card-delta').textContent).toBe(
      '▲ 10 dari kemarin',
    );
    expect(card.querySelectorAll('.prod-card-bar')).toHaveLength(5);
    expect(card.querySelectorAll('.prod-card-bar-date')).toHaveLength(0);
    expect([...card.querySelectorAll('.prod-card-bar')].map((bar) => bar.style.height)).toEqual([
      '37px',
      '59px',
      '33px',
      '46px',
      '64px',
    ]);
    expect(card.querySelector('.prod-card-bars').getAttribute('aria-label')).toBe(
      'Total hari ini, 5 hari terakhir: 20, 32, 18, 25, 35',
    );
  });

  it('renders zeros without division errors', () => {
    const card = TotalCard({
      series: SAMPLE_SERIES.map((item) => day(item.date, 0)),
    });

    expect(card.querySelector('.prod-card-total-number').textContent).toBe('0');
    expect(card.querySelector('.prod-card-total .prod-card-delta').textContent).toBe(
      '= 0 dari kemarin',
    );
    expect([...card.querySelectorAll('.prod-card-bar')].map((bar) => bar.style.height)).toEqual([
      '4px',
      '4px',
      '4px',
      '4px',
      '4px',
    ]);
  });
});
