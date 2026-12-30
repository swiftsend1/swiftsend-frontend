import PropTypes from 'prop-types';
import PlaneMark from './PlaneMark';

const NODES = [
  { id: 'mm', label: 'Mobile money', sub: 'M-Pesa · MTN · Airtel', x: 90, y: 70 },
  { id: 'bank', label: 'Banks', sub: 'Local accounts', x: 90, y: 250 },
  { id: 'usdt', label: 'USDT', sub: 'Stablecoin', x: 510, y: 70 },
  { id: 'usdc', label: 'USDC', sub: 'Stablecoin', x: 510, y: 250 },
  { id: 'wallet', label: 'SwiftSend wallets', sub: 'People and businesses', x: 300, y: 300 },
];
const HUB = { x: 300, y: 160 };

/** SwiftSend at the centre of fiat, stablecoin and payment networks, with money moving between them. */
const NetworkGraphic = ({ className = '' }) => (
  <svg viewBox="0 0 600 340" className={`w-full ${className}`} role="img" aria-label="SwiftSend connects mobile money, banks, USDT, USDC and SwiftSend wallets">
    <defs>
      <radialGradient id="ss-hub-glow"><stop offset="0%" stopColor="#e4b638" stopOpacity=".45" /><stop offset="100%" stopColor="#e4b638" stopOpacity="0" /></radialGradient>
    </defs>
    {NODES.map((n, i) => {
      const d = `M${n.x},${n.y} Q${(n.x + HUB.x) / 2},${n.y < HUB.y ? HUB.y - 10 : HUB.y + 10} ${HUB.x},${HUB.y}`;
      return (
        <g key={n.id}>
          <path d={d} fill="none" stroke="var(--border)" strokeWidth="2" />
          <path d={d} fill="none" stroke="#e4b638" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="10 190" className="ss-flow" style={{ animationDelay: `${i * 0.45}s` }} />
        </g>
      );
    })}
    <circle cx={HUB.x} cy={HUB.y} r="80" fill="url(#ss-hub-glow)" />
    <rect x={HUB.x - 38} y={HUB.y - 38} width="76" height="76" rx="22" fill="#e4b638" />
    <PlaneMark x={HUB.x} y={HUB.y} size={44} angle={-45} color="#171717" />
    {NODES.map((n) => (
      <g key={`${n.id}-label`}>
        <rect x={n.x - 74} y={n.y - 24} width="148" height="48" rx="16" fill="var(--surface)" stroke="var(--border)" />
        <text x={n.x} y={n.y - 3} textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="800">{n.label}</text>
        <text x={n.x} y={n.y + 14} textAnchor="middle" fill="var(--muted)" fontSize="10.5" fontWeight="600">{n.sub}</text>
      </g>
    ))}
  </svg>
);

NetworkGraphic.propTypes = { className: PropTypes.string };

export default NetworkGraphic;
