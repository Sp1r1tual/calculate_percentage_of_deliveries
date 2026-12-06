import { $ } from '../../lib/dom.js';
import { formatPercent, formatDelta } from '../../lib/format.js';

const GOALS = [60, 70, 80, 90, 95, 99];
const ACCEPT_STEPS = [1, 2, 5, 10, 20, 50, 100];
const SKIP_STEPS = [1, 2, 3, 5, 10];
const BODIES = ['needRows', 'upRows', 'downRows'];

const row = (cells, cls = '') =>
  `<tr${cls ? ` class="${cls}"` : ''}>${cells.map(([v, c]) => `<td${c ? ` class="${c}"` : ''}>${v}</td>`).join('')}</tr>`;

export function clearForecastTables() {
  BODIES.forEach((id) => { $(id).innerHTML = ''; });
}

export function renderForecastTables({ accepted, total, percent, target, need }) {
  const goals = [...new Set([...GOALS, target])].sort((x, y) => x - y);
  $('needRows').innerHTML = goals.map((g) => {
    const k = need(g);
    const [more, after] = k === 0 ? ['вже досягнуто', '—'] : k === Infinity ? ['недосяжно', '—'] : [`+${k}`, total + k];
    const isGoal = g === target;
    return row([[`${formatPercent(g)}${isGoal ? ' · ваша ціль' : ''}`], [more, 'num'], [after, 'num']], isGoal ? 'is-goal' : '');
  }).join('');

  $('upRows').innerHTML = ACCEPT_STEPS.map((k) => {
    const next = ((accepted + k) / (total + k)) * 100;
    return row([[`+${k}`], [`${accepted + k} з ${total + k}`, 'num'], [formatPercent(next), 'num'], [formatDelta(next - percent), 'num is-up']]);
  }).join('');

  $('downRows').innerHTML = SKIP_STEPS.map((k) => {
    const next = (accepted / (total + k)) * 100;
    return row([[k], [formatPercent(next), 'num'], [formatDelta(next - percent), 'num is-down']]);
  }).join('');
}
