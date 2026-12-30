import { h } from '../../utils/dom.js';

export const LEVEL_MIN = [1, 51, 400, 1000];

const MONTH_LABELS = [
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
];

const LEVEL_TITLES = ['0 poin', '1–50 poin', '51–399 poin', '400–999 poin', '≥ 1.000 poin'];

const WEEKDAY_LABELS = ['Sen', '', 'Rab', '', 'Jum', '', ''];

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Map a daily point total to an activity level from 0 to 4.
 * Missing, negative, or non-numeric values map to level 0.
 *
 * @param {number} points
 * @returns {0 | 1 | 2 | 3 | 4}
 */
export function levelOf(points) {
  if (typeof points !== 'number' || !Number.isFinite(points) || points <= 0) return 0;

  let level = 0;
  for (const minimum of LEVEL_MIN) {
    if (points >= minimum) level++;
  }
  return level;
}

function buildMonths(mondayDates) {
  const candidates = [];
  for (let column = 0; column < mondayDates.length; column++) {
    const month = mondayDates[column].getMonth();
    const previousMonth = column > 0 ? mondayDates[column - 1].getMonth() : -1;
    if (month !== previousMonth) {
      candidates.push({ column, label: MONTH_LABELS[month] });
    }
  }

  const visibleCandidates = candidates.filter(({ column }) => column < mondayDates.length - 2);
  const months = Array.from({ length: mondayDates.length }, () => '');

  for (let index = 0; index < visibleCandidates.length; index++) {
    const current = visibleCandidates[index];
    const next = visibleCandidates[index + 1];
    if (!next || next.column - current.column >= 3) {
      months[current.column] = current.label;
    }
  }

  return months;
}

/**
 * Build a Monday-first activity grid ending on `now`, using local calendar dates.
 *
 * @param {Record<string, { dayTotal?: number } | undefined> | null | undefined} history
 * @param {Date} now
 * @param {number} [weeks=52]
 * @returns {{
 *   cells: { date: string, points: number, level: number }[],
 *   months: string[],
 *   total: number,
 *   activeDays: number,
 * }}
 */
export function buildGrid(history, now, weeks = 52) {
  const source = now instanceof Date ? now : new Date(now);
  const today = new Date(source.getFullYear(), source.getMonth(), source.getDate());
  if (Number.isNaN(today.getTime())) return { cells: [], months: [], total: 0, activeDays: 0 };
  const todayDay = today.getDay();
  const mondayOffset = todayDay === 0 ? -6 : 1 - todayDay;
  const currentMonday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + mondayOffset,
  );
  // shortcut: week count capped at 520, raise it if a longer range is ever needed
  const weekCount = Math.min(Number.isInteger(weeks) && weeks > 0 ? weeks : 52, 520);
  const start = new Date(
    currentMonday.getFullYear(),
    currentMonday.getMonth(),
    currentMonday.getDate() - (weekCount - 1) * 7,
  );

  const cells = [];
  const mondayDates = [];
  let total = 0;
  let activeDays = 0;

  for (let index = 0; ; index++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    if (date > today) break;

    const dateKey = formatLocalDate(date);
    const rawPoints = history?.[dateKey]?.dayTotal;
    const points =
      typeof rawPoints === 'number' && Number.isFinite(rawPoints) && rawPoints > 0 ? rawPoints : 0;
    const level = levelOf(points);

    cells.push({ date: dateKey, points, level });
    total += points;
    if (points > 0) activeDays++;
    if (date.getDay() === 1) mondayDates.push(date);
  }

  return {
    cells,
    months: buildMonths(mondayDates),
    total,
    activeDays,
  };
}

function formatDisplayDate(dateKey) {
  const [year, month, day] = dateKey.split('-');
  return `${Number(day)} ${MONTH_LABELS[Number(month) - 1]} ${year}`;
}

/**
 * @param {{ history: Record<string, { dayTotal?: number } | undefined> | null | undefined, now?: Date }} props
 * @returns {HTMLElement}
 */
export function ActivityGrid({ history, now = new Date() } = {}) {
  const grid = buildGrid(history, now);
  const summary = `${grid.total.toLocaleString()} poin dalam 52 minggu, ${grid.activeDays} hari aktif`;
  const scroller = h(
    'div',
    { className: 'activity-scroll' },
    h(
      'div',
      { className: 'activity-track' },
      h(
        'div',
        { className: 'activity-months', 'aria-hidden': 'true' },
        ...grid.months.map((label) => h('span', { className: 'activity-month' }, label)),
      ),
      h(
        'div',
        { className: 'activity-grid', role: 'group', 'aria-label': summary },
        ...grid.cells.map((cell) => {
          const label = `${formatDisplayDate(cell.date)}: ${cell.points.toLocaleString()} poin`;
          return h('div', {
            className: `activity-cell activity-l${cell.level}`,
            title: label,
            'aria-label': label,
          });
        }),
      ),
    ),
  );

  return h(
    'section',
    { className: 'activity-panel' },
    h(
      'div',
      { className: 'activity-header' },
      h('h3', { className: 'activity-title' }, 'Aktivitas produktivitas'),
      h('div', { className: 'activity-summary' }, summary),
    ),
    h(
      'div',
      { className: 'activity-body' },
      h(
        'div',
        { className: 'activity-weekdays', 'aria-hidden': 'true' },
        ...WEEKDAY_LABELS.map((label) => h('span', { className: 'activity-weekday' }, label)),
      ),
      scroller,
    ),
    h(
      'div',
      { className: 'activity-legend' },
      h('span', { className: 'activity-legend-label' }, 'Sedikit'),
      h(
        'div',
        { className: 'activity-legend-swatches' },
        ...LEVEL_TITLES.map((title, level) =>
          h('span', {
            className: `activity-swatch activity-l${level}`,
            title,
          }),
        ),
      ),
      h('span', { className: 'activity-legend-label' }, 'Banyak'),
    ),
  );
}
