export const parseNumber = (value) => {
  const v = parseFloat(String(value).replace(',', '.'));
  return isNaN(v) || v < 0 ? 0 : v;
};

export const decimalsOf = (value) => Math.min(2, (String(value).replace(',', '.').split('.')[1] || '').length);

export const round2 = (x) => Math.round(x * 100) / 100;

export const formatNumber = (x) => String(round2(x)).replace('.', ',');

export const formatPercent = (x) => `${formatNumber(x)}%`;

export const formatDelta = (x) => {
  const r = round2(x);
  return `${r > 0 ? '+' : ''}${formatNumber(r)} п.п.`;
};
