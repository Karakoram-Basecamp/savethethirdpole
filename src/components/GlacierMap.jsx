import { useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import glaciers from '../data/geo/top-glaciers.json';
import styles from './GlacierMap.module.css';

/**
 * Glacier maps for the Dashboard, drawn in SVG from the Glacier Atlas
 * outlines of the ten largest glaciers of the Karakoram (simplified copy in
 * src/data/geo/top-glaciers.json).
 *
 * Exports:
 *  - GLACIERS       the glacier records (area in km², elevations in m …)
 *  - GlacierMap     outline map, coloured by a chosen metric, with a ranked list
 *  - AspectRose     which way each glacier faces
 *  - ElevationChart lowest-to-highest elevation of each glacier
 */

const W = 760;
const H = 520;

/** Glacier records with friendly units. */
export const GLACIERS = glaciers.features
  .map((f) => {
    const p = f.properties;
    return {
      name: p.name,
      id: p.glacier_id,
      area: p.area / 1e6, // m² → km²
      minEle: p.min_ele,
      maxEle: p.max_ele,
      meanEle: p.mean_ele,
      range: p.max_ele - p.min_ele,
      slope: p.mean_slope,
      aspect: p.mean_asp,
      sector: p.asp_sector,
      feature: f,
    };
  })
  .sort((a, b) => b.area - a.area);

/** Metrics the map can be coloured by. */
export const METRICS = [
  { key: 'area', label: 'Area', unit: 'km²', fmt: (v) => v.toFixed(0) },
  { key: 'meanEle', label: 'Mean elevation', unit: 'm', fmt: (v) => Math.round(v).toLocaleString('en-US') },
  { key: 'range', label: 'Elevation range', unit: 'm', fmt: (v) => Math.round(v).toLocaleString('en-US') },
  { key: 'slope', label: 'Mean slope', unit: '°', fmt: (v) => v.toFixed(1) },
];

/** Blend two hex colours; t = 0…1. Used for the sequential colour scale. */
const LOW = [207, 229, 250]; // pale ice blue
const HIGH = [22, 58, 95]; // deep blue
const shade = (t) => `rgb(${LOW.map((c, i) => Math.round(c + (HIGH[i] - c) * t)).join(',')})`;

/** Outline map of the ten glaciers with a metric switch and a ranked list. */
export function GlacierMap() {
  const [metricKey, setMetricKey] = useState('area');
  const [selected, setSelected] = useState(GLACIERS[0].name);
  const [hover, setHover] = useState(null);
  const metric = METRICS.find((m) => m.key === metricKey);

  const { path } = useMemo(() => {
    const projection = geoMercator().fitExtent([[24, 24], [W - 24, H - 24]], glaciers);
    return { path: geoPath(projection) };
  }, []);

  const values = GLACIERS.map((g) => g[metricKey]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const t = (v) => (max === min ? 1 : (v - min) / (max - min));
  const ranked = [...GLACIERS].sort((a, b) => b[metricKey] - a[metricKey]);
  const active = GLACIERS.find((g) => g.name === (hover || selected));

  return (
    <div className={styles.wrap}>
      {/* Metric switch */}
      <div className={styles.switch} role="radiogroup" aria-label="Colour the glaciers by">
        <span className={styles.switchLabel}>Colour by</span>
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            role="radio"
            aria-checked={metricKey === m.key}
            className={`${styles.chip} ${metricKey === m.key ? styles.chipOn : ''}`}
            onClick={() => setMetricKey(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <figure className={styles.mapFig}>
          <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={`Map of the ten largest Karakoram glaciers, coloured by ${metric.label.toLowerCase()}`}>
            {GLACIERS.map((g) => {
              const isActive = g.name === active?.name;
              return (
                <path
                  key={g.name}
                  d={path(g.feature)}
                  fill={shade(t(g[metricKey]))}
                  className={`${styles.glacier} ${isActive ? styles.glacierOn : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${g.name}: ${metric.fmt(g[metricKey])} ${metric.unit}`}
                  onMouseEnter={() => setHover(g.name)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(g.name)}
                  onBlur={() => setHover(null)}
                  onClick={() => setSelected(g.name)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected(g.name)}
                />
              );
            })}
            {GLACIERS.map((g) => {
              const [x, y] = path.centroid(g.feature);
              return (
                <text key={g.name} x={x} y={y} className={styles.label} aria-hidden="true">
                  {g.name}
                </text>
              );
            })}
          </svg>

          {/* Legend */}
          <figcaption className={styles.legend}>
            <span>
              {metric.fmt(min)} {metric.unit}
            </span>
            <span className={styles.ramp} aria-hidden="true" />
            <span>
              {metric.fmt(max)} {metric.unit}
            </span>
          </figcaption>
        </figure>

        <aside className={styles.side}>
          {/* Details of the selected / hovered glacier */}
          {active && (
            <div className={styles.detail} aria-live="polite">
              <p className={styles.detailKicker}>{active.id}</p>
              <h3>{active.name} Glacier</h3>
              <dl className={styles.stats}>
                <div>
                  <dt>Area</dt>
                  <dd>{active.area.toFixed(0)} km²</dd>
                </div>
                <div>
                  <dt>Elevation</dt>
                  <dd>
                    {active.minEle.toLocaleString('en-US')}–{active.maxEle.toLocaleString('en-US')} m
                  </dd>
                </div>
                <div>
                  <dt>Mean elevation</dt>
                  <dd>{Math.round(active.meanEle).toLocaleString('en-US')} m</dd>
                </div>
                <div>
                  <dt>Mean slope</dt>
                  <dd>{active.slope.toFixed(1)}°</dd>
                </div>
                <div>
                  <dt>Faces</dt>
                  <dd>
                    {active.sector} ({Math.round(active.aspect)}°)
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* Ranked list for the chosen metric */}
          <ol className={styles.rank} aria-label={`Glaciers ranked by ${metric.label.toLowerCase()}`}>
            {ranked.map((g) => (
              <li key={g.name}>
                <button
                  type="button"
                  className={`${styles.rankRow} ${g.name === active?.name ? styles.rankOn : ''}`}
                  onClick={() => setSelected(g.name)}
                  onMouseEnter={() => setHover(g.name)}
                  onMouseLeave={() => setHover(null)}
                >
                  <span className={styles.rankName}>{g.name}</span>
                  <span className={styles.rankBar} aria-hidden="true">
                    <span style={{ width: `${(g[metricKey] / max) * 100}%`, background: shade(t(g[metricKey])) }} />
                  </span>
                  <span className={styles.rankVal}>
                    {metric.fmt(g[metricKey])} {metric.unit}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}

/** Polar chart: each spoke points the way a glacier faces; length = area. */
export function AspectRose() {
  const size = 420;
  const c = size / 2;
  const maxR = c - 54;
  const maxArea = Math.max(...GLACIERS.map((g) => g.area));
  const [hover, setHover] = useState(null);
  const pos = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [c + r * Math.cos(a), c + r * Math.sin(a)];
  };

  return (
    <figure className={styles.roseFig}>
      <svg viewBox={`0 0 ${size} ${size}`} className={styles.rose} role="img" aria-label="Which way each glacier faces; longer spokes are larger glaciers">
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <circle key={k} cx={c} cy={c} r={maxR * k} className={styles.ring} />
        ))}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
          const [x, y] = pos(d, maxR);
          const [lx, ly] = pos(d, maxR + 22);
          return (
            <g key={d}>
              <line x1={c} y1={c} x2={x} y2={y} className={styles.axis} />
              <text x={lx} y={ly + 4} className={styles.compass}>
                {['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][d / 45]}
              </text>
            </g>
          );
        })}
        {GLACIERS.map((g) => {
          const r = Math.sqrt(g.area / maxArea) * maxR;
          const [x, y] = pos(g.aspect, r);
          const on = hover === g.name;
          return (
            <g key={g.name} onMouseEnter={() => setHover(g.name)} onMouseLeave={() => setHover(null)}>
              <line x1={c} y1={c} x2={x} y2={y} className={`${styles.spoke} ${on ? styles.spokeOn : ''}`} />
              <circle cx={x} cy={y} r={on ? 7 : 5} className={styles.tip}>
                <title>
                  {g.name}: faces {g.sector} ({Math.round(g.aspect)}°), {g.area.toFixed(0)} km²
                </title>
              </circle>
            </g>
          );
        })}
        {hover && (
          <text x={c} y={size - 6} className={styles.roseHover}>
            {hover}
          </text>
        )}
      </svg>
      <figcaption className={styles.roseList}>
        {GLACIERS.map((g) => (
          <span key={g.name} className={hover === g.name ? styles.roseOn : undefined} onMouseEnter={() => setHover(g.name)} onMouseLeave={() => setHover(null)}>
            <strong>{g.name}</strong> {g.sector}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/** Horizontal chart: lowest to highest point of each glacier, mean marked. */
export function ElevationChart() {
  const top = 9000;
  const bottom = 2000;
  const x = (v) => ((v - bottom) / (top - bottom)) * 100;
  const ticks = [2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000];
  const rows = [...GLACIERS].sort((a, b) => b.maxEle - a.maxEle);

  return (
    <figure className={styles.elev}>
      <div className={styles.elevRows} role="table" aria-label="Elevation range of each glacier, in metres">
        {rows.map((g) => (
          <div key={g.name} className={styles.elevRow} role="row">
            <span className={styles.elevName} role="rowheader">
              {g.name}
            </span>
            <span className={styles.elevTrack} role="cell" aria-label={`${g.minEle} to ${g.maxEle} m, mean ${Math.round(g.meanEle)} m`}>
              <span className={styles.elevBar} style={{ left: `${x(g.minEle)}%`, width: `${x(g.maxEle) - x(g.minEle)}%` }} />
              <span className={styles.elevMean} style={{ left: `${x(g.meanEle)}%` }} title={`Mean ${Math.round(g.meanEle)} m`} />
            </span>
            <span className={styles.elevVals} role="cell">
              {g.minEle.toLocaleString('en-US')}–{g.maxEle.toLocaleString('en-US')} m
            </span>
          </div>
        ))}
        <div className={styles.elevAxis} aria-hidden="true">
          <span />
          <span className={styles.elevTicks}>
            {ticks.map((t) => (
              <span key={t} style={{ left: `${x(t)}%` }}>
                {t / 1000}k
              </span>
            ))}
          </span>
          <span />
        </div>
      </div>
      <figcaption className={styles.elevKey}>
        <span className={styles.elevKeyBar} /> lowest to highest point
        <span className={styles.elevKeyMean} /> mean elevation (m above sea level)
      </figcaption>
    </figure>
  );
}
