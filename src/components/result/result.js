import { $ } from '../../lib/dom.js';
import { formatPercent } from '../../lib/format.js';
import { createProgressRing } from '../progress-ring/progress-ring.js';

export function createResult() {
  const paintRing = createProgressRing($('ring'));

  return {
    render({ percent, target, toGoal, total }) {
      const goal = formatPercent(target);
      $('percent').textContent = formatPercent(percent);
      paintRing(percent);

      if (toGoal === 0) {
        $('goal').innerHTML = `Ціль <b>${goal}</b> вже досягнута!`;
        $('goalSub').textContent = 'Тримайте темп';
      } else if (toGoal === Infinity) {
        $('goal').innerHTML = '<b>100%</b> недосяжні, поки є не прийняті замовлення';
        $('goalSub').textContent = 'Оберіть ціль нижче 100%';
      } else {
        $('goal').innerHTML = `До цілі <b>${goal}</b> прийміть поспіль ще <b>${toGoal}</b> зам.`;
        $('goalSub').textContent = `Усього буде ${total + toGoal} зам.`;
      }
    },
    clear() {
      $('percent').textContent = '—';
      paintRing(0);
      $('goal').textContent = 'Виправте дані вище, щоб побачити результат';
      $('goalSub').textContent = '';
    },
  };
}
