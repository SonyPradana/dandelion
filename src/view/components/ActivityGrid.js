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
  const todayDay = today.getDay();
  const mondayOffset = todayDay === 0 ? -6 : 1 - todayDay;
  const currentMonday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + mondayOffset,
  );
  const weekCount = Number.isInteger(weeks) && weeks > 0 ? weeks : 52;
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
