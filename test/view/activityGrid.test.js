/* oxlint-disable new-cap */
import { describe, it, expect } from 'vitest';
import {
  LEVEL_MIN,
  levelOf,
  buildGrid,
  ActivityGrid,
} from '../../src/view/components/ActivityGrid.js';

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

describe('LEVEL_MIN', () => {
  it('defines the lower thresholds for levels 1 through 4', () => {
    expect(LEVEL_MIN).toEqual([1, 51, 400, 1000]);
  });
});

describe('levelOf', () => {
  it('maps the exact acceptance thresholds to levels 0 through 4', () => {
    expect([0, 1, 50, 51, 399, 400, 999, 1000].map((points) => levelOf(points))).toEqual([
      0, 1, 1, 2, 2, 3, 3, 4,
    ]);
  });

  it('returns level 4 above 1000 points', () => {
    expect(levelOf(1001)).toBe(4);
    expect(levelOf(13_200)).toBe(4);
  });

  it('returns level 0 for missing, negative, or non-numeric values', () => {
    expect(levelOf()).toBe(0);
    expect(levelOf(null)).toBe(0);
    expect(levelOf(undefined)).toBe(0);
    expect(levelOf(-1)).toBe(0);
    expect(levelOf('500')).toBe(0);
    expect(levelOf(Number.NaN)).toBe(0);
    expect(levelOf(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('buildGrid', () => {
  it('places Tuesday 29 Dec 2026 in the last column, second row, without future cells', () => {
    const now = new Date(2026, 11, 29, 15, 30);
    const futureDate = localDateKey(new Date(2026, 11, 30));
    const grid = buildGrid(
      {
        [futureDate]: { dayTotal: 999 },
        '2026-12-29': { dayTotal: 480 },
      },
      now,
    );

    expect(grid.cells).toHaveLength(359);
    expect(grid.cells[0].date).toBe('2026-01-05');
    expect(grid.cells.at(-1)).toEqual({
      date: '2026-12-29',
      points: 480,
      level: 3,
    });
    expect((grid.cells.length - 1) % 7).toBe(1);
    expect(Math.ceil(grid.cells.length / 7)).toBe(52);
    expect(grid.cells.some((cell) => cell.date > '2026-12-29')).toBe(false);
    expect(grid.total).toBe(480);
    expect(grid.activeDays).toBe(1);
  });

  it('keeps dates contiguous across week, month, and year boundaries', () => {
    const now = new Date(2026, 0, 6);
    const grid = buildGrid({}, now);

    for (let index = 1; index < grid.cells.length; index++) {
      const [year, month, day] = grid.cells[index - 1].date.split('-').map(Number);
      const expectedNext = localDateKey(new Date(year, month - 1, day + 1));
      expect(grid.cells[index].date).toBe(expectedNext);
    }

    const dates = new Set(grid.cells.map((cell) => cell.date));
    expect(dates.size).toBe(grid.cells.length);
    expect(grid.cells.some((cell) => cell.date === '2025-12-31')).toBe(true);
    expect(grid.cells.some((cell) => cell.date === '2026-01-01')).toBe(true);
  });

  it('handles an empty history with level 0 cells and zero totals', () => {
    const grid = buildGrid({}, new Date(2026, 11, 29));

    expect(grid.cells).toHaveLength(359);
    expect(grid.cells.every((cell) => cell.points === 0 && cell.level === 0)).toBe(true);
    expect(grid.total).toBe(0);
    expect(grid.activeDays).toBe(0);
  });

  it('maps history values to levels and aggregates total and active days', () => {
    const grid = buildGrid(
      {
        _meta: { weights: { radio: 1 } },
        '2026-12-21': { dayTotal: 0 },
        '2026-12-22': { dayTotal: 1 },
        '2026-12-23': { dayTotal: 50 },
        '2026-12-24': { dayTotal: 51 },
        '2026-12-25': { dayTotal: 399 },
        '2026-12-26': { dayTotal: 400 },
        '2026-12-27': { dayTotal: 999 },
        '2026-12-28': { dayTotal: 1000 },
        '2026-12-29': { dayTotal: -25 },
      },
      new Date(2026, 11, 29),
    );

    const byDate = Object.fromEntries(grid.cells.map((cell) => [cell.date, cell]));
    expect(byDate['2026-12-21']).toEqual({ date: '2026-12-21', points: 0, level: 0 });
    expect(byDate['2026-12-22'].level).toBe(1);
    expect(byDate['2026-12-23'].level).toBe(1);
    expect(byDate['2026-12-24'].level).toBe(2);
    expect(byDate['2026-12-25'].level).toBe(2);
    expect(byDate['2026-12-26'].level).toBe(3);
    expect(byDate['2026-12-27'].level).toBe(3);
    expect(byDate['2026-12-28'].level).toBe(4);
    expect(byDate['2026-12-29']).toEqual({ date: '2026-12-29', points: 0, level: 0 });
    expect(grid.total).toBe(1 + 50 + 51 + 399 + 400 + 999 + 1000);
    expect(grid.activeDays).toBe(7);
  });

  it('returns one month label slot per column and skips labels too close to the next', () => {
    const grid = buildGrid({}, new Date(2026, 1, 2), 6);
    // Columns: Dec 29 2025, Jan 5, Jan 12, Jan 19, Jan 26, Feb 2 2026.
    // Feb is in the last two columns; Dec is only one column before Jan.
    expect(grid.cells[0].date).toBe('2025-12-29');
    expect(grid.months).toEqual(['', 'Jan', '', '', '', '']);
  });

  it('does not place month labels in the last two columns', () => {
    const grid = buildGrid({}, new Date(2026, 3, 15), 5);
    // Columns: Mar 16, Mar 23, Mar 30, Apr 6, Apr 13 2026.
    // Apr 6 is in the second-to-last column, so only Mar is shown.
    expect(grid.cells[0].date).toBe('2026-03-16');
    expect(grid.months).toEqual(['Mar', '', '', '', '']);
  });

  it('shows monthly labels for the 52-week grid', () => {
    const grid = buildGrid({}, new Date(2026, 11, 29));

    expect(grid.months).toHaveLength(52);
    expect(grid.months[0]).toBe('Jan');
    expect(grid.months[48]).toBe('Des');
    expect(grid.months.at(-2)).toBe('');
    expect(grid.months.at(-1)).toBe('');
    expect(grid.months.filter(Boolean)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]);
  });

  it('supports a custom week count starting on Monday', () => {
    const grid = buildGrid({}, new Date(2026, 11, 29), 2);

    expect(grid.cells).toHaveLength(9);
    expect(grid.cells[0].date).toBe('2026-12-21');
    expect(grid.cells.at(-1).date).toBe('2026-12-29');
    expect(grid.months).toEqual(['', '']);
  });

  it('returns an empty grid for an invalid date instead of looping forever', () => {
    const grid = buildGrid({}, new Date('nope'));

    expect(grid.cells).toEqual([]);
    expect(grid.months).toEqual([]);
    expect(grid.total).toBe(0);
    expect(grid.activeDays).toBe(0);
  });

  it('caps an extreme week count at 520 weeks', () => {
    const grid = buildGrid({}, new Date(2026, 11, 29), 1e9);

    expect(grid.cells).toHaveLength(3635);
    expect(grid.cells.at(-1).date).toBe('2026-12-29');
  });
});

describe('ActivityGrid', () => {
  it('renders the panel, summary, labeled cells, months, weekdays, and legend', () => {
    const history = {
      '2026-12-29': { dayTotal: 480 },
      '2026-12-28': { dayTotal: 1234 },
      '2026-12-27': { dayTotal: 51 },
    };
    const panel = ActivityGrid({ history, now: new Date(2026, 11, 29) });
    const summary = `${(1765).toLocaleString()} poin dalam 52 minggu, 3 hari aktif`;

    expect(panel.tagName).toBe('SECTION');
    expect(panel.classList.contains('activity-panel')).toBe(true);
    expect(panel.querySelector('.activity-title').textContent).toBe('Aktivitas produktivitas');
    expect(panel.querySelector('.activity-summary').textContent).toBe(summary);

    const scroller = panel.querySelector('.activity-scroll');
    expect(scroller).not.toBeNull();

    const grid = panel.querySelector('.activity-grid');
    expect(grid.getAttribute('role')).toBe('group');
    expect(grid.getAttribute('aria-label')).toBe(summary);

    const cells = grid.querySelectorAll('.activity-cell');
    expect(cells).toHaveLength(359);
    expect(cells[cells.length - 1].classList.contains('activity-l3')).toBe(true);
    expect(cells[cells.length - 1].getAttribute('title')).toBe('29 Des 2026: 480 poin');
    expect(cells[cells.length - 1].getAttribute('aria-label')).toBe('29 Des 2026: 480 poin');
    expect(cells[cells.length - 2].classList.contains('activity-l4')).toBe(true);
    expect(cells[cells.length - 2].getAttribute('title')).toBe(
      `28 Des 2026: ${(1234).toLocaleString()} poin`,
    );
    expect(cells[cells.length - 3].classList.contains('activity-l2')).toBe(true);

    const months = [...panel.querySelectorAll('.activity-month')];
    expect(months).toHaveLength(52);
    expect(months.filter((month) => month.textContent).map((month) => month.textContent)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]);

    const weekdays = [...panel.querySelectorAll('.activity-weekday')];
    expect(weekdays.map((weekday) => weekday.textContent)).toEqual([
      'Sen',
      '',
      'Rab',
      '',
      'Jum',
      '',
      '',
    ]);

    expect(
      [...panel.querySelectorAll('.activity-legend-label')].map((label) => label.textContent),
    ).toEqual(['Sedikit', 'Banyak']);
    const swatches = panel.querySelectorAll('.activity-swatch');
    expect(swatches).toHaveLength(5);
    expect([...swatches].map((swatch) => swatch.className)).toEqual([
      'activity-swatch activity-l0',
      'activity-swatch activity-l1',
      'activity-swatch activity-l2',
      'activity-swatch activity-l3',
      'activity-swatch activity-l4',
    ]);
    expect([...swatches].map((swatch) => swatch.getAttribute('title'))).toEqual([
      '0 poin',
      '1–50 poin',
      '51–399 poin',
      '400–999 poin',
      '≥ 1.000 poin',
    ]);
  });

  it('renders an empty history with level 0 cells and zero summary', () => {
    const panel = ActivityGrid({ history: {}, now: new Date(2026, 11, 29) });
    const summary = '0 poin dalam 52 minggu, 0 hari aktif';

    expect(panel.querySelector('.activity-summary').textContent).toBe(summary);
    expect(panel.querySelector('.activity-grid').getAttribute('aria-label')).toBe(summary);

    const cells = panel.querySelectorAll('.activity-cell');
    expect(cells).toHaveLength(359);
    expect([...cells].every((cell) => cell.classList.contains('activity-l0'))).toBe(true);
    expect(cells[cells.length - 1].getAttribute('title')).toBe('29 Des 2026: 0 poin');
  });
});
