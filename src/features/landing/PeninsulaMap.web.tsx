import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { mapZonesWithVenues, nextTourIndex, project, type MapZoneWithVenues } from './yucatanMap';
import { MAP_VIEWBOX, STATE_PATHS } from './yucatanShape';

/** Márgenes laterales del SVG donde viven las etiquetas (patrón del globo de Susie & Jay). */
const SIDE = 420;
const TOP = 60;
const VB = { x: -SIDE, y: -TOP, w: MAP_VIEWBOX.width + SIDE * 2, h: MAP_VIEWBOX.height + TOP * 2 };
const LABEL_W = 230;
const LABEL_H = 46;
const TOUR_MS = 2600;

/** Retícula de meridianos y paralelos cada 0.5° (efecto malla). */
function graticule(): string {
  const parts: string[] = [];
  for (let lon = -92.5; lon <= -86.5; lon += 0.5) {
    const a = project(lon, 21.75);
    const b = project(lon, 17.7);
    parts.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`);
  }
  for (let lat = 18; lat <= 21.5; lat += 0.5) {
    const a = project(-92.6, lat);
    const b = project(-86.6, lat);
    parts.push(`M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`);
  }
  return parts.join('');
}

interface PlacedZone extends MapZoneWithVenues {
  labelX: number;
  labelY: number;
}

/** Reparte las etiquetas de cada lado en una columna con espacio uniforme. */
function placeLabels(zones: MapZoneWithVenues[]): PlacedZone[] {
  const bySide = (side: 'left' | 'right') => zones.filter((z) => z.side === side).sort((a, b) => a.y - b.y);
  const column = (list: MapZoneWithVenues[], x: number): PlacedZone[] => {
    const gap = MAP_VIEWBOX.height / (list.length + 1);
    return list.map((z, i) => ({ ...z, labelX: x, labelY: gap * (i + 1) }));
  };
  return [...column(bySide('left'), -SIDE + 40), ...column(bySide('right'), MAP_VIEWBOX.width + SIDE - 40 - LABEL_W)];
}

const GRATICULE = graticule();
const ZONES = placeLabels(mapZonesWithVenues());

export function PeninsulaMap() {
  const [activeZone, setActiveZone] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState(-1);
  const [isDrawn, setIsDrawn] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = ZONES.find((z) => z.zone === activeZone) ?? null;
  const tourZone = activeZone ? null : (ZONES[tourIndex]?.zone ?? null);

  // Al elegir una zona, la galería que se despliega entra en pantalla sola.
  useEffect(() => {
    if (!activeZone) return;
    const id = window.setTimeout(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }, 450);
    return () => window.clearTimeout(id);
  }, [activeZone]);

  // Dibujo de entrada al aparecer en pantalla.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsDrawn(true), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Recorrido automático: ilumina una zona tras otra mientras nadie interactúa.
  useEffect(() => {
    if (!isDrawn || activeZone || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setTourIndex((i) => nextTourIndex(i, ZONES.length)), TOUR_MS);
    return () => window.clearInterval(id);
  }, [isDrawn, activeZone, isPaused]);

  // Profundidad: las capas se desplazan distinto según el cursor (variables --px / --py).
  useEffect(() => {
    const el = stageRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', px.toFixed(3));
        el.style.setProperty('--py', py.toFixed(3));
      });
    };
    const onEnter = () => setIsPaused(true);
    const onLeave = () => {
      setIsPaused(false);
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const toggle = (zone: string) => setActiveZone((cur) => (cur === zone ? null : zone));
  const onKey = (zone: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(zone);
    }
  };

  const stageClass = ['pl-map-stage', isDrawn && 'is-drawn', activeZone && 'has-active'].filter(Boolean).join(' ');

  return (
    <section id="mapa" className="pl-map-section">
      <header className="pl-map-head" data-reveal>
        <span className="pl-small pl-muted">Dónde celebramos</span>
        <h2>Yucatán, zona por zona.</h2>
        <p className="pl-small pl-muted">Toca una zona para ver sus lugares.</p>
      </header>

      <div ref={stageRef} className={stageClass}>
        <svg
          className="pl-map"
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          role="img"
          aria-label="Mapa de la península de Yucatán con las zonas donde hay lugares"
        >
          <defs>
            <clipPath id="pl-land">
              {Object.values(STATE_PATHS).map((d) => (
                <path key={d.slice(0, 24)} d={d} />
              ))}
            </clipPath>
          </defs>

          <g className="pl-layer pl-layer--back">
            <g className="pl-map-land">
              {Object.entries(STATE_PATHS).map(([state, d]) => (
                <path key={state} d={d} pathLength={1} />
              ))}
            </g>
            <path className="pl-map-grid" d={GRATICULE} clipPath="url(#pl-land)" />
          </g>

          <g className="pl-layer pl-layer--front">
            {ZONES.map((z, i) => {
              const isActive = z.zone === activeZone;
              const isTour = z.zone === tourZone;
              const anchorX = z.side === 'left' ? z.labelX + LABEL_W : z.labelX;
              const cy = z.labelY + LABEL_H / 2;
              const cls = ['pl-zone', isActive && 'is-active', isTour && 'is-tour'].filter(Boolean).join(' ');
              return (
                <g key={z.zone} className={cls} style={{ ['--i' as string]: i }}>
                  <path
                    className="pl-leader"
                    d={`M${anchorX},${cy}L${z.x.toFixed(1)},${z.y.toFixed(1)}`}
                    pathLength={1}
                  />
                  <circle className="pl-pulse" cx={z.x} cy={z.y} r={18} />
                  {isActive && <circle key={`ripple-${z.zone}`} className="pl-ripple" cx={z.x} cy={z.y} r={60} />}
                  <circle className="pl-dot-ring" cx={z.x} cy={z.y} r={14} />
                  <circle className="pl-dot" cx={z.x} cy={z.y} r={5} onClick={() => toggle(z.zone)} />
                  <g
                    className="pl-tag"
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`${z.zone}: ${z.venues.length} lugar${z.venues.length > 1 ? 'es' : ''}`}
                    onClick={() => toggle(z.zone)}
                    onKeyDown={onKey(z.zone)}
                  >
                    <rect x={z.labelX} y={z.labelY} width={LABEL_W} height={LABEL_H} />
                    <rect
                      className="pl-tag-bar"
                      x={z.side === 'left' ? z.labelX + LABEL_W - 3 : z.labelX}
                      y={z.labelY}
                      width={3}
                      height={LABEL_H}
                    />
                    <text x={z.labelX + LABEL_W / 2} y={cy + 6} textAnchor="middle">
                      {z.zone.toUpperCase()}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <ul className="pl-map-chips">
        {ZONES.map((z) => (
          <li key={z.zone}>
            <button
              type="button"
              className={z.zone === activeZone ? 'is-active' : ''}
              aria-pressed={z.zone === activeZone}
              onClick={() => toggle(z.zone)}
            >
              {z.zone}
            </button>
          </li>
        ))}
      </ul>

      <div ref={panelRef} className={`pl-map-panel${active ? ' is-open' : ''}`} aria-live="polite">
        <div>
          {active && (
            <div key={active.zone} className="pl-map-panel-inner">
              <div className="pl-map-panel-head">
                <h3>{active.zone}</h3>
                <button type="button" className="pl-small" onClick={() => setActiveZone(null)}>
                  Cerrar
                </button>
              </div>
              {active.venues.map((v) => (
                <article key={v.id} className="pl-map-venue">
                  <div className="pl-gallery">
                    {v.images.map((src, i) => (
                      <figure key={src} style={{ ['--d' as string]: `${i * 110}ms` }}>
                        <img src={src} alt={`${v.typeLabel} en ${active.zone}`} loading="lazy" />
                      </figure>
                    ))}
                  </div>
                  <div className="pl-map-venue-info">
                    <div className="pl-map-venue-top">
                      <strong>{v.typeLabel}</strong>
                      <span className="pl-small pl-muted">Hasta {v.capacity} invitados</span>
                    </div>
                    <p>{v.description}</p>
                    <div className="pl-map-events">
                      {v.events.map((e) => (
                        <span key={e}>{e}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
