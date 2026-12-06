import { $ } from '../../lib/dom.js';
import { storage } from '../../lib/storage.js';
import { parseNumber, decimalsOf, round2 } from '../../lib/format.js';

const DATA_KEY = 'glovo';

const FIELDS = {
  accepted: { decimal: false, min: 0, max: Infinity },
  current: { decimal: true, min: 1, max: 100 },
  target: { decimal: true, min: 1, max: 100 },
};

export function initDataForm(onChange) {
  const inputs = { accepted: $('accepted'), current: $('current'), target: $('target') };

  try {
    const saved = JSON.parse(storage.get(DATA_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      inputs.accepted.value = saved.a ?? inputs.accepted.value;
      inputs.current.value = saved.c ?? inputs.current.value;
      inputs.target.value = saved.g ?? inputs.target.value;
    }
  } catch {}

  const step = (id, delta) => {
    const el = inputs[id];
    const { min, max } = FIELDS[id];
    const next = Math.min(max, Math.max(min, round2(parseNumber(el.value) + delta)));
    el.value = el.value.includes(',') ? String(next).replace('.', ',') : String(next);
    onChange();
  };

  Object.entries(inputs).forEach(([id, el]) => {
    el.addEventListener('input', () => {
      const clean = el.value.replace(FIELDS[id].decimal ? /[^\d.,]/g : /\D/g, '');
      if (clean !== el.value) el.value = clean;
      onChange();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      step(id, e.key === 'ArrowUp' ? 1 : -1);
    });
  });

  document.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const [id, delta] = button.dataset.step.split(':');
      step(id, Number(delta));
    });
  });

  return {
    read() {
      storage.set(DATA_KEY, JSON.stringify({ a: inputs.accepted.value, c: inputs.current.value, g: inputs.target.value }));
      return {
        accepted: Math.round(parseNumber(inputs.accepted.value)),
        current: parseNumber(inputs.current.value),
        target: parseNumber(inputs.target.value),
        currentDecimals: decimalsOf(inputs.current.value),
      };
    },
    setError(message) {
      $('error').textContent = message;
    },
    setNotes({ hint, warning }) {
      $('hint').hidden = !hint;
      $('warning').hidden = !warning;
    },
  };
}
