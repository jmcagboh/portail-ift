import { useState } from 'react';

const colors = ['#a78bfa', '#38bdf8', '#fbbf24', '#f87171', '#34d399'];
const cx = 300;
const cy = 200;
const rx = 210;
const ry = 140;

export default function NetworkGraph({ communities }) {
  const [active, setActive] = useState(null);
  const maxEvents = Math.max(1, ...communities.map((c) => c.events));

  const nodes = communities.map((c, i) => {
    const angle = (-90 + (360 / communities.length) * i) * (Math.PI / 180);
    return {
      ...c,
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
      r: 16 + (c.events / maxEvents) * 12,
      color: colors[i % colors.length],
    };
  });
  const current = nodes.find((n) => n.id === active);

  return (
    <div className='net'>
      <svg viewBox='0 0 600 400' className='net-svg'>
        <defs>
          <radialGradient id='hubGlow'>
            <stop offset='0' stopColor='#7dd3fc' stopOpacity='1' />
            <stop offset='1' stopColor='#2563eb' stopOpacity='0.85' />
          </radialGradient>
        </defs>

        <ellipse cx={cx} cy={cy} rx={rx + 50} ry={ry + 50} className='net-orbit' />

        {nodes.map((n) => (
          <line
            key={'line-' + n.id}
            x1={cx}
            y1={cy}
            x2={n.x}
            y2={n.y}
            stroke={n.color}
            className={'net-line' + (active === n.id ? ' on' : '')}
          />
        ))}

        <circle cx={cx} cy={cy} r='46' className='net-pulse' />
        <circle cx={cx} cy={cy} r='34' fill='url(#hubGlow)' />
        <text x={cx} y={cy + 5} className='net-hub-text'>IFT</text>

        {nodes.map((n) => (
          <g
            key={n.id}
            className='net-node'
            onMouseEnter={() => setActive(n.id)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive(n.id)}
          >
            <circle cx={n.x} cy={n.y} r={n.r + 9} fill={n.color} opacity='0.14' />
            <circle cx={n.x} cy={n.y} r={n.r} fill='#0b1b3a' stroke={n.color} strokeWidth='2.5' />
            <text x={n.x} y={n.y + 5} textAnchor='middle' className='net-initial' fill={n.color}>
              {n.name.charAt(0).toUpperCase()}
            </text>
            <text x={n.x} y={n.y + n.r + 20} textAnchor='middle' className='net-label'>
              {n.name.length > 18 ? n.name.slice(0, 17) + '…' : n.name}
            </text>
          </g>
        ))}
      </svg>

      <div className='net-info'>
        {current ? (
          <>
            <strong>{current.name}</strong> : {current.events} événement(s), {current.registrations} participant(s),
            {' '}{current.youth} jeune(s) touché(s)
          </>
        ) : (
          'Survolez une communauté pour voir son impact.'
        )}
      </div>
    </div>
  );
}