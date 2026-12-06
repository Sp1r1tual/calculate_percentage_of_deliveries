const SVG_NS = 'http://www.w3.org/2000/svg';

export function createProgressRing(svg, { segments = 20, radius = 84, gap = 0.09 } = {}) {
  const point = (a) => `${100 + radius * Math.cos(a)} ${100 + radius * Math.sin(a)}`;

  const paths = Array.from({ length: segments }, (_, i) => {
    const a0 = (i / segments) * 2 * Math.PI - Math.PI / 2 + gap;
    const a1 = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2 - gap;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', `M${point(a0)} A${radius} ${radius} 0 0 1 ${point(a1)}`);
    svg.appendChild(path);
    return path;
  });

  return (percent) => {
    const lit = Math.round((percent / 100) * segments);
    paths.forEach((p, i) => { p.style.stroke = i < lit ? 'var(--accent)' : 'var(--track)'; });
  };
}
