function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Build a contiguous daily series ending on `now` using local calendar dates.
 * Missing days are represented as 0.
 *
 * @param {Record<string, Record<string, number>|undefined>|null|undefined} history
 * @param {string} key
 * @param {Date} now
 * @param {number} [days=5]
 * @returns {{ date: string, value: number }[]}
 */
export function buildSeries(history, key, now, days = 5) {
  const source = now instanceof Date ? now : new Date(now);
  const base = new Date(source.getFullYear(), source.getMonth(), source.getDate());
  const series = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() - offset);
    const dateKey = formatLocalDate(date);
    const raw = history?.[dateKey]?.[key];
    series.push({ date: dateKey, value: typeof raw === 'number' ? raw : 0 });
  }

  return series;
}

/**
 * Compare the latest day in a series with the previous day.
 *
 * @param {{ date: string, value: number }[]} series
 * @returns {{ diff: number, direction: 'up' | 'down' | 'flat' }}
 */
export function deltaOf(series) {
  if (!Array.isArray(series) || series.length === 0) {
    return { diff: 0, direction: 'flat' };
  }

  const current = Number(series[series.length - 1]?.value) || 0;
  const previous = series.length > 1 ? Number(series[series.length - 2]?.value) || 0 : 0;
  const diff = current - previous;

  if (diff > 0) return { diff, direction: 'up' };
  if (diff < 0) return { diff, direction: 'down' };
  return { diff: 0, direction: 'flat' };
}
