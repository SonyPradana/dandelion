import { h, html } from '../../utils/dom.js';

export const PRODUCTIVITY_CATEGORIES = [
  { id: 'radio', title: 'Radio' },
  { id: 'freetext', title: 'Teks' },
  { id: 'dropdown', title: 'Dropdown' },
  { id: 'formNotChecked', title: 'Tidak Periksa' },
  { id: 'formZen', title: 'Zen' },
  { id: 'registerForm', title: 'Register' },
];

const CATEGORY_ICON_PATHS = {
  radio: 'M4 9h16v11H4zM6 9l11-5M8 14.5h.01M13 13h4M13 16h4',
  freetext: 'M5 5h14M12 5v14M9 19h6',
  dropdown: 'M4 6h16v12H4zM9 11l3 3 3-3',
  formNotChecked: 'M6 6l12 12M18 6L6 18',
  formZen: 'M5 19c0-9 6-14 14-14 0 9-5 14-14 14zM5 19l8-8',
  registerForm: 'M6 4h12v16H6zM9 9h6M9 13h6',
};

const CATEGORY_TITLES = Object.fromEntries(
  PRODUCTIVITY_CATEGORIES.map((category) => [category.id, category.title]),
);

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

function deltaText({ diff, direction }) {
  if (direction === 'up') return `▲ ${diff.toLocaleString()}`;
  if (direction === 'down') return `▼ ${Math.abs(diff).toLocaleString()}`;
  return '= 0';
}

function createIcon(categoryId) {
  const iconPath = CATEGORY_ICON_PATHS[categoryId] || CATEGORY_ICON_PATHS.registerForm;
  return html`<svg
    class="prod-card-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="${iconPath}" />
  </svg>`.firstElementChild;
}

function buildBars({ title, series, maxHeight, variant, showDates = true }) {
  const values = series.map((day) => Number(day.value) || 0);
  const peak = Math.max(1, ...values);
  const label = `${title}, ${series.length} hari terakhir: ${values
    .map((value) => value.toLocaleString())
    .join(', ')}`;

  const chart = h('div', {
    className: `prod-card-bars prod-card-bars-${variant}`,
    role: 'img',
    'aria-label': label,
  });

  series.forEach((day, index) => {
    const value = values[index];
    const height = Math.max(4, Math.round((value / peak) * maxHeight));
    const isToday = index === series.length - 1;

    chart.append(
      h(
        'div',
        { className: 'prod-card-bar-col' },
        h(
          'div',
          { className: 'prod-card-bar-plot' },
          h('div', {
            className: `prod-card-bar${isToday ? ' is-today' : ''}`,
            style: { height: `${height}px` },
          }),
        ),
        showDates
          ? h('span', { className: 'prod-card-bar-date' }, String(day.date).slice(8, 10))
          : null,
      ),
    );
  });

  return chart;
}

/**
 * @param {{ id: string, title: string, series: { date: string, value: number }[], allTime: number }} props
 * @returns {HTMLElement}
 */
export function CategoryCard({ id, title, series, allTime }) {
  const displayTitle = title || CATEGORY_TITLES[id] || id;
  const latest = series.length > 0 ? Number(series[series.length - 1]?.value) || 0 : 0;
  const delta = deltaOf(series);
  const total = Number(allTime) || 0;

  return h(
    'article',
    {
      className: 'prod-card prod-card-category',
      dataset: { category: id },
    },
    h(
      'div',
      { className: 'prod-card-top' },
      h(
        'div',
        { className: 'prod-card-title-wrap' },
        createIcon(id),
        h('h4', { className: 'prod-card-title' }, displayTitle),
      ),
      h(
        'span',
        {
          className: `prod-card-delta prod-card-delta-pill prod-card-delta-${delta.direction}`,
        },
        deltaText(delta),
      ),
    ),
    h(
      'div',
      { className: 'prod-card-body' },
      h(
        'div',
        { className: 'prod-card-figures' },
        h('div', { className: 'prod-card-value' }, latest.toLocaleString()),
        h('div', { className: 'prod-card-alltime' }, `total ${total.toLocaleString()}`),
      ),
      buildBars({ title: displayTitle, series, maxHeight: 52, variant: 'category' }),
    ),
  );
}

/**
 * @param {{ series: { date: string, value: number }[] }} props
 * @returns {HTMLElement}
 */
export function TotalCard({ series }) {
  const latest = series.length > 0 ? Number(series[series.length - 1]?.value) || 0 : 0;
  const delta = deltaOf(series);

  return h(
    'section',
    { className: 'prod-card prod-card-total' },
    h(
      'div',
      { className: 'prod-card-total-main' },
      h('h4', { className: 'prod-card-total-label' }, 'Total hari ini'),
      h(
        'div',
        { className: 'prod-card-total-value' },
        h('span', { className: 'prod-card-total-number' }, latest.toLocaleString()),
        h('span', { className: 'prod-card-total-unit' }, 'poin'),
      ),
      h(
        'div',
        { className: `prod-card-delta prod-card-delta-${delta.direction}` },
        `${deltaText(delta)} dari kemarin`,
      ),
    ),
    buildBars({
      title: 'Total hari ini',
      series,
      maxHeight: 64,
      variant: 'total',
      showDates: false,
    }),
  );
}
