import { useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import styles from './ThirdPoleMap.module.css';

/**
 * ThirdPoleMap — a simple, self-contained map of the Third Pole
 * (Hindu Kush, Karakoram, Pamir, Himalaya and the Tibetan Plateau).
 *
 * Drawn in SVG from Natural Earth country outlines (world-atlas), so it
 * needs no map tiles or internet connection and follows the light/dark theme.
 * Shows the eight HKH countries, an approximate outline of the region,
 * the main ranges and Gilgit-Baltistan.
 *
 * @param {object} [focus] Optional box to highlight, e.g. the Karakoram:
 *        { west, east, south, north, label }
 */

/** The eight countries of the Hindu Kush Himalaya (ICIMOD). */
export const HKH_COUNTRIES = ['Afghanistan', 'Bangladesh', 'Bhutan', 'China', 'India', 'Myanmar', 'Nepal', 'Pakistan'];

/**
 * Approximate, generalised outline of the Hindu Kush Himalaya region,
 * traced by hand after ICIMOD's HKH boundary. For orientation only.
 * [longitude, latitude]
 */
const HKH_OUTLINE = [
  [61.0, 34.2], [63.2, 36.6], [66.5, 37.8], [70.5, 38.6], [73.5, 39.6], [75.6, 39.8], [78.0, 37.6],
  [81.0, 36.6], [86.0, 36.4], [90.5, 37.0], [94.5, 37.8], [98.5, 38.4], [101.5, 37.6], [103.4, 35.0],
  [104.2, 32.0], [103.2, 28.6], [101.8, 25.6], [99.6, 22.8], [97.6, 22.4], [95.2, 24.0], [92.6, 25.0],
  [90.0, 25.8], [88.0, 26.4], [85.0, 26.8], [82.2, 27.6], [79.6, 28.8], [77.4, 30.4], [75.6, 32.0],
  [74.0, 32.6], [72.2, 33.0], [70.6, 32.0], [69.6, 30.6], [67.6, 29.8], [65.0, 30.0], [62.4, 31.2],
  [61.0, 34.2],
];

const RANGE_LABELS = [
  { name: 'Hindu Kush', at: [68.4, 34.7] },
  { name: 'Pamir', at: [73.4, 38.6] },
  { name: 'Karakoram', at: [77.4, 34.4], anchor: 'start' },
  { name: 'Himalaya', at: [82.4, 29.9] },
  { name: 'Tibetan Plateau', at: [89.5, 33.2] },
];

const COUNTRY_LABELS = [
  { name: 'Afghanistan', at: [65.2, 33.0] },
  { name: 'Pakistan', at: [69.0, 28.4] },
  { name: 'India', at: [79.0, 23.5] },
  { name: 'Nepal', at: [84.2, 27.6] },
  { name: 'Bhutan', at: [90.5, 27.3] },
  { name: 'Bangladesh', at: [90.2, 23.4] },
  { name: 'Myanmar', at: [96.2, 21.0] },
  { name: 'China', at: [97.5, 35.6] },
];

/** dx/dy/anchor place each label clear of its neighbours. */
const PLACES = [
  { name: 'Gilgit-Baltistan', at: [74.6, 35.9], major: true, dx: -12, dy: -14, anchor: 'end' },
  { name: 'K2', at: [76.51, 35.88], dx: 7, dy: -5, anchor: 'start' },
  { name: 'Everest', at: [86.93, 27.99], dx: 0, dy: -9, anchor: 'middle' },
];

const W = 800;
const H = 500;

export default function ThirdPoleMap({ focus, caption = true }) {
  const [hover, setHover] = useState(null);

  const { countries, path, project } = useMemo(() => {
    const all = feature(world, world.objects.countries).features;
    // Frame the map on the region (roughly 58–107°E, 19–44°N)
    const frame = {
      type: 'Feature',
      geometry: { type: 'MultiPoint', coordinates: [[58, 19], [107, 44]] },
    };
    const projection = geoMercator().fitExtent([[8, 8], [W - 8, H - 8]], frame);
    const pathGen = geoPath(projection);
    const visible = all.filter((f) => {
      const [[x0, y0], [x1, y1]] = pathGen.bounds(f);
      return x1 > -50 && x0 < W + 50 && y1 > -50 && y0 < H + 50;
    });
    return { countries: visible, path: pathGen, project: projection };
  }, []);

  const outline = useMemo(() => path({ type: 'Polygon', coordinates: [HKH_OUTLINE] }), [path]);
  const focusBox = focus
    ? path({
        type: 'Polygon',
        coordinates: [[[focus.west, focus.south], [focus.west, focus.north], [focus.east, focus.north], [focus.east, focus.south], [focus.west, focus.south]]],
      })
    : null;
  const pt = (c) => project(c);

  return (
    <figure className={styles.figure}>
      <div className={styles.frame}>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-labelledby="tp-map-title tp-map-desc">
          <title id="tp-map-title">Map of the Third Pole</title>
          <desc id="tp-map-desc">
            The Hindu Kush Himalaya spans eight countries: {HKH_COUNTRIES.join(', ')}. Gilgit-Baltistan lies in the Karakoram, at the western heart of the region.
          </desc>

          {/* Countries */}
          <g>
            {countries.map((f) => {
              const name = f.properties.name;
              const hkh = HKH_COUNTRIES.includes(name);
              return (
                <path
                  key={f.id || name}
                  d={path(f)}
                  className={hkh ? styles.hkh : styles.land}
                  onMouseEnter={() => hkh && setHover(name)}
                  onMouseLeave={() => setHover(null)}
                >
                  <title>{name}</title>
                </path>
              );
            })}
          </g>

          {/* Approximate HKH extent */}
          <path d={outline} className={styles.outline} />

          {focusBox && <path d={focusBox} className={styles.focus} />}

          {/* Country labels */}
          <g className={styles.countryLabels} aria-hidden="true">
            {COUNTRY_LABELS.map((c) => {
              const [x, y] = pt(c.at);
              return (
                <text key={c.name} x={x} y={y} className={hover === c.name ? styles.labelHot : undefined}>
                  {c.name}
                </text>
              );
            })}
          </g>

          {/* Range labels */}
          <g className={styles.rangeLabels} aria-hidden="true">
            {RANGE_LABELS.map((r) => {
              const [x, y] = pt(r.at);
              return (
                <text key={r.name} x={x} y={y} textAnchor={r.anchor || 'middle'}>
                  {r.name}
                </text>
              );
            })}
          </g>

          {/* Places */}
          <g aria-hidden="true">
            {PLACES.map((p) => {
              const [x, y] = pt(p.at);
              return (
                <g key={p.name} className={p.major ? styles.placeMajor : styles.place}>
                  {p.major && <circle cx={x} cy={y} r={14} className={styles.pulse} />}
                  <circle cx={x} cy={y} r={p.major ? 6 : 3.5} />
                  <text x={x + p.dx} y={y + p.dy} textAnchor={p.anchor}>
                    {p.name}
                  </text>
                </g>
              );
            })}
          </g>

          {focus?.label && (() => {
            const [x, y] = pt([focus.east, focus.north]);
            return (
              <text x={x + 6} y={y - 6} className={styles.focusLabel}>
                {focus.label}
              </text>
            );
          })()}
        </svg>
      </div>

      {caption && (
        <figcaption className={styles.caption}>
          <span className={styles.key}>
            <span className={styles.swatchHkh} /> HKH countries
          </span>
          <span className={styles.key}>
            <span className={styles.swatchOutline} /> Approximate extent of the Hindu Kush Himalaya
          </span>
          {focus && (
            <span className={styles.key}>
              <span className={styles.swatchFocus} /> {focus.label}
            </span>
          )}
          <span className={styles.note}>Country outlines: Natural Earth. Region outline simplified, after ICIMOD. Boundaries are not authoritative.</span>
        </figcaption>
      )}
    </figure>
  );
}
