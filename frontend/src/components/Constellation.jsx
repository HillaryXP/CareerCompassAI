// Decorative node-graph that echoes the "career paths" concept: nodes (roles)
// connected by routes, with a few animated traveling dashes to suggest motion.
export default function Constellation() {
  const nodes = [
    { x: 60, y: 90 }, { x: 220, y: 40 }, { x: 380, y: 120 },
    { x: 520, y: 55 }, { x: 640, y: 160 }, { x: 460, y: 230 },
    { x: 280, y: 210 }, { x: 120, y: 250 }, { x: 700, y: 280 },
  ];
  const edges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [1, 6], [3, 5], [4, 8],
  ];

  return (
    <svg viewBox="0 0 760 320" width="100%" height="100%" style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--gold-400)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--gold-400)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x} y1={nodes[a].y}
          x2={nodes[b].x} y2={nodes[b].y}
          stroke="var(--line-strong)"
          strokeWidth="1.5"
        />
      ))}
      {edges.slice(0, 4).map(([a, b], i) => (
        <line
          key={`d${i}`}
          x1={nodes[a].x} y1={nodes[a].y}
          x2={nodes[b].x} y2={nodes[b].y}
          stroke="var(--gold-400)"
          strokeWidth="2"
          strokeDasharray="6 10"
          opacity="0.7"
          style={{ animation: `dashTravel ${4 + i}s linear infinite` }}
        />
      ))}
      {nodes.map((n, i) => (
        <g key={i} style={{ animation: `drift ${6 + (i % 3)}s ease-in-out infinite`, animationDelay: `${i * 0.4}s` }}>
          <circle cx={n.x} cy={n.y} r="22" fill="url(#nodeGlow)" />
          <circle
            cx={n.x} cy={n.y}
            r={i % 3 === 0 ? 6 : 4}
            fill={i % 4 === 0 ? 'var(--teal-400)' : 'var(--gold-300)'}
            style={{ animation: `pulseGlow ${3 + (i % 2)}s ease-in-out infinite` }}
          />
        </g>
      ))}
    </svg>
  );
}
