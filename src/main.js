import { inferTotal, acceptsToGoal, validate } from './lib/deliveries.js';
import { initThemeToggle } from './components/theme-toggle/theme-toggle.js';
import { initHeader } from './components/header/header.js';
import { initDataForm } from './components/data-form/data-form.js';
import { createResult } from './components/result/result.js';
import { renderForecastTables, clearForecastTables } from './components/forecast-tables/forecast-tables.js';
import { initBookmarkModal } from './components/bookmark-modal/bookmark-modal.js';

initThemeToggle();

const result = createResult();
const form = initDataForm(update);

function update() {
  const { accepted, current, target, currentDecimals } = form.read();

  const error = validate(accepted, current, target);
  form.setError(error);
  if (error) {
    form.setNotes({ hint: false, warning: false });
    result.clear();
    clearForecastTables();
    return;
  }

  const { total, exact, ambiguous } = inferTotal(accepted, current, currentDecimals);
  form.setNotes({ hint: exact && ambiguous && currentDecimals < 2, warning: !exact });

  const percent = (accepted / total) * 100;
  const need = (goal) => acceptsToGoal(accepted, total, goal);

  result.render({ percent, target, toGoal: need(target), total });
  renderForecastTables({ accepted, total, percent, target, need });
}

update();
initHeader();
initBookmarkModal();
