import { useId } from 'react';

export default function Sparkline({ values, color = '#38bdf8' }) {
  const id = useId().replace(/:/g, '');
  const w = 100;
  const h = 34;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points = values.map((v, i) => [
    (i / Math.max(values.length - 1, 1)) * w,
    h - 3 - ((v - min) / range) * (h - 8),
  ]);
  const line = points
    .map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1))
    .join(' ');
  const area = line + ' L' + w + ',' + h + ' L0,' + h + ' Z';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio='none' className='spark'>
      <defs>
        <linearGradient id={id} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor={color} stopOpacity='0.35' />
          <stop offset='1' stopColor={color} stopOpacity='0' />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill='none' stroke={color} strokeWidth='2' vectorEffect='non-scaling-stroke' />
    </svg>
  );
}