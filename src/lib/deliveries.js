export function inferTotal(accepted, percent, decimals) {
  const scale = 10 ** decimals;
  const estimate = (accepted * 100) / percent;
  const shown = Math.round(percent * scale);
  let best = null;
  let matches = 0;
  for (let t = Math.max(accepted, Math.floor(estimate) - 3); t <= Math.ceil(estimate) + 3; t++) {
    if (Math.round((accepted / t) * 100 * scale) !== shown) continue;
    matches++;
    if (best === null || Math.abs(t - estimate) < Math.abs(best - estimate)) best = t;
  }
  return best === null
    ? { total: Math.max(accepted, Math.round(estimate)), exact: false, ambiguous: false }
    : { total: best, exact: true, ambiguous: matches > 1 };
}

export function acceptsToGoal(accepted, total, goal) {
  const g = Math.round(goal * 100);
  if (accepted * 10000 >= g * total) return 0;
  if (g >= 10000) return Infinity;
  return Math.ceil((g * total - 10000 * accepted) / (10000 - g));
}

export function validate(accepted, current, target) {
  if (current < 1 || current > 100) return 'Відсоток зараз має бути від 1 до 100.';
  if (target < 1 || target > 100) return 'Цільовий відсоток має бути від 1 до 100.';
  if (accepted <= 0) return 'Введіть кількість прийнятих замовлень.';
  return '';
}
