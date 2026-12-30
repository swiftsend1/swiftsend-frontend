import PropTypes from 'prop-types';
import { useId } from 'react';
import PlaneMark from './PlaneMark';
import { COUNTRY_LIST } from '../data/countries';
import { prefersReducedMotion } from '../lib/motion';

// An equirectangular view of Africa between 6°W–52°E and 16°N–16°S.
const W = -6, E = 52, N = 16, S = -16, K = 12;
const px = ([lon, lat]) => [(lon - W) * K, (N - lat) * K];
const poly = (pts) => pts.map((p) => px(p).map((n) => n.toFixed(1)).join(',')).join(' ');

// Simplified coastline (lon, lat), clipped to the frame.
const LAND = [[-6, 16], [39, 16], [40, 15], [41.7, 13.4], [43.3, 12.5], [43.2, 11.5], [44.5, 10.4], [46, 10.7], [48, 11.2], [51.2, 11.8], [51.1, 10.4], [50.4, 8.6], [49, 6], [47.6, 4.3], [46, 2.2], [44, 1], [42.5, -0.6], [40.9, -2.3], [39.7, -4], [38.9, -5.8], [39.3, -6.8], [39.4, -8], [39.7, -10], [40.4, -11], [40.5, -13], [40.7, -15], [40, -16], [11.8, -16], [12.4, -14], [13.6, -12], [13.2, -9], [12.3, -6], [11.8, -4.5], [10, -2.5], [9.3, -1], [9.5, 0.5], [9.8, 2.5], [9.6, 3.8], [8.6, 4.6], [7, 4.4], [5.5, 4.9], [4.5, 6.2], [3.4, 6.4], [1.2, 6.1], [-1, 5.1], [-3, 5.1], [-6, 4.6]];
const MADAGASCAR = [[49.3, -12], [50.2, -14.5], [50.4, -16], [44.2, -16], [44.5, -15.5], [46.2, -15.6], [47.9, -13.5], [48.9, -12.4]];
const LAKES = [
  [[31.7, -1], [32.3, 0.2], [33.3, 0.3], [34.1, -0.3], [33.9, -1.6], [32.9, -2.6], [31.8, -2.2]], // Victoria
  [[29.2, -3.4], [29.6, -4.8], [30.2, -6], [30.6, -7.5], [31.1, -8.6], [30.7, -8.7], [30, -7.4], [29.4, -6.2], [29.1, -4.8]], // Tanganyika
  [[34, -9.5], [34.6, -11], [34.9, -12.5], [35.2, -14.2], [34.7, -14], [34.3, -12.2], [33.9, -10.5]], // Malawi
];
const CITY = { KE: [36.82, -1.29], TZ: [39.28, -6.79], UG: [32.58, 0.35], NG: [3.38, 6.52] };
// Where each label sits relative to its dot, so they don't collide.
const LABEL = { KE: [12, 4, 'start'], TZ: [12, 14, 'start'], UG: [-12, -6, 'end'], NG: [0, -30, 'middle'] };

/** A gentle arc from a to b, bowing upwards, and the point and heading halfway along. */
function arc(a, b) {
  const [x1, y1] = px(a), [x2, y2] = px(b);
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  let nx = -dy / len, ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(90, len * 0.28);
  const cx = (x1 + x2) / 2 + nx * lift, cy = (y1 + y2) / 2 + ny * lift;
  const mid = [0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2];
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, mid, angle };
}

const ALL_PAIRS = [['KE', 'TZ'], ['KE', 'UG'], ['KE', 'NG'], ['UG', 'TZ'], ['UG', 'NG'], ['TZ', 'NG']];

/**
 * The corridors SwiftSend flies as routes on a map. Pass the catalog's corridors to
 * dim routes that aren't open yet; planes fly the open ones.
 */
const RouteMap = ({ corridors, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const still = prefersReducedMotion();
  const open = (a, b) => !corridors || corridors.some((c) => c.available && ((c.from === a && c.to === b) || (c.from === b && c.to === a)));
  const routes = ALL_PAIRS.map(([a, b], i) => ({ a, b, i, open: open(a, b), ...arc(CITY[a], CITY[b]) }));

  return (
    <svg viewBox={`0 0 ${(E - W) * K} ${(N - S) * K}`} className={`w-full rounded-[22px] border ${className}`} style={{ background: 'var(--surface)', borderColor: 'var(--border)' }} role="img" aria-label={`Route map: ${routes.filter((r) => r.open).map((r) => `${r.a} to ${r.b}`).join(', ')}`}>
      {[10, 0, -10].map((lat) => (
        <g key={lat}>
          <line x1="0" x2={(E - W) * K} y1={px([0, lat])[1]} y2={px([0, lat])[1]} stroke="var(--border)" strokeDasharray={lat === 0 ? '6 6' : '2 8'} />
          <text x="8" y={px([0, lat])[1] - 6} fill="var(--muted)" fontSize="10" fontWeight="700">{lat === 0 ? 'EQUATOR 0°' : `${Math.abs(lat)}°${lat > 0 ? 'N' : 'S'}`}</text>
        </g>
      ))}
      {[10, 20, 30, 40].map((lon) => <line key={lon} y1="0" y2={(N - S) * K} x1={px([lon, 0])[0]} x2={px([lon, 0])[0]} stroke="var(--border)" strokeDasharray="2 8" />)}

      <polygon points={poly(LAND)} fill="var(--ss-land, #ebe4cf)" stroke="var(--border)" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={poly(MADAGASCAR)} fill="var(--ss-land, #ebe4cf)" stroke="var(--border)" strokeWidth="1.5" strokeLinejoin="round" />
      {LAKES.map((lake, i) => <polygon key={i} points={poly(lake)} fill="var(--surface)" stroke="var(--border)" />)}

      {routes.map((r) => (
        <path key={`${r.a}${r.b}`} id={`${uid}-${r.a}${r.b}`} d={r.d} fill="none" stroke={r.open ? '#e4b638' : 'var(--border)'} strokeWidth={r.open ? 2.2 : 1.5} strokeDasharray={r.open ? '1 7' : '4 6'} strokeLinecap="round" opacity={r.open ? 1 : 0.8} />
      ))}

      {routes.filter((r) => r.open).map((r) => (still ? (
        <PlaneMark key={`p${r.a}${r.b}`} x={r.mid[0]} y={r.mid[1]} size={20} angle={r.angle} />
      ) : (
        <g key={`p${r.a}${r.b}`}>
          <PlaneMark size={20} />
          <animateMotion dur={`${5 + (r.i % 3)}s`} begin={`-${(r.i * 0.9).toFixed(1)}s`} repeatCount="indefinite" rotate="auto" keyPoints={r.i % 2 ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear">
            <mpath href={`#${uid}-${r.a}${r.b}`} />
          </animateMotion>
        </g>
      )))}

      {COUNTRY_LIST.map((c) => {
        const [x, y] = px(CITY[c.code]);
        const [dx, dy, anchor] = LABEL[c.code];
        return (
          <g key={c.code}>
            <circle cx={x} cy={y} r="9" fill="#e4b638" opacity=".25" />
            <circle cx={x} cy={y} r="4.5" fill="#171717" stroke="#e4b638" strokeWidth="2" />
            <text x={x + dx} y={y + dy} textAnchor={anchor} fill="var(--text)" fontSize="17" fontWeight="800" style={{ fontFamily: '"Bricolage Grotesque Variable", sans-serif' }}>{c.airport}</text>
            <text x={x + dx} y={y + dy + 13} textAnchor={anchor} fill="var(--muted)" fontSize="10.5" fontWeight="600">{c.city}</text>
          </g>
        );
      })}
    </svg>
  );
};

RouteMap.propTypes = { corridors: PropTypes.array, className: PropTypes.string };

export default RouteMap;
