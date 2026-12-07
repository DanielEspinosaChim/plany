import { useEffect, useRef } from 'react';

import {
  HERO_BEATS,
  HERO_CHAPTERS,
  HERO_FRAME_COUNT,
  beatAnchorProgress,
  beatOpacity,
  chapterIndexAt,
  frameIndexAt,
  frameUrl,
  progressFromScroll,
  smoothToward,
  timeAt,
  veilOpacityAt,
  type FrameSet,
  type HeroBeat,
} from './heroTimeline';
import { HOW_IT_WORKS, landingExperiences, landingPlaces } from './landingContent';
import { heroScrollLength } from '@/theme/tokens';

import { AppLink } from './AppLink.web';
import { APP_ROUTES } from './appRoutes';

type BeatId = HeroBeat['id'];

/** Anclas del menú: id del DOM → tramo del video donde aparece esa información. */
const ANCHORS: { id: string; beat: BeatId }[] = [
  { id: 'experiencias', beat: 'experiencias' },
  { id: 'lugares', beat: 'lugares' },
  { id: 'como-funciona', beat: 'pasos' },
  { id: 'reservar', beat: 'final' },
];

/** Orden de carga: primero el cuadro inicial, luego uno de cada 8 y al final el resto. */
function loadOrder(count: number): number[] {
  const all = Array.from({ length: count }, (_, i) => i);
  return [0, ...all.filter((i) => i > 0 && i % 8 === 0), ...all.filter((i) => i > 0 && i % 8 !== 0)];
}

export function HeroScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const chaptersRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const experienciasRef = useRef<HTMLDivElement>(null);
  const lugaresRef = useRef<HTMLDivElement>(null);
  const veloRef = useRef<HTMLDivElement>(null);
  const pasosRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);

  const experiences = landingExperiences();
  const places = landingPlaces();
  const beatById = Object.fromEntries(HERO_BEATS.map((b) => [b.id, b])) as Record<BeatId, HeroBeat>;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!section || !canvas || !ctx) return;

    const isSmall = window.matchMedia('(max-width: 768px)').matches;
    const set: FrameSet = isSmall ? 'm' : 'd';
    section.style.height = `${(isSmall ? heroScrollLength.mobile : heroScrollLength.desktop) * 100}vh`;

    const beatEls: Record<BeatId, HTMLDivElement | null> = {
      intro: introRef.current,
      experiencias: experienciasRef.current,
      lugares: lugaresRef.current,
      velo: veloRef.current,
      pasos: pasosRef.current,
      final: finalRef.current,
    };
    const frames: (HTMLImageElement | null)[] = new Array(HERO_FRAME_COUNT).fill(null);
    let current = 0;
    let raf = 0;

    const nearestLoaded = (index: number): HTMLImageElement | null => {
      for (let d = 0; d < HERO_FRAME_COUNT; d++) {
        const before = frames[index - d];
        if (before) return before;
        const after = frames[index + d];
        if (after) return after;
      }
      return null;
    };

    const draw = (index: number) => {
      const img = nearestLoaded(index);
      if (!img) return;
      const { width: cw, height: ch } = canvas;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      draw(current);
    };

    const readTarget = (): number => {
      const rect = section.getBoundingClientRect();
      return progressFromScroll(-rect.top, rect.height, window.innerHeight);
    };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = readTarget();
    let last = 0;

    const render = (progress: number) => {
      const t = timeAt(progress);
      const index = frameIndexAt(progress);
      if (index !== current) {
        current = index;
        draw(index);
      }
      if (veilRef.current) veilRef.current.style.opacity = String(veilOpacityAt(t));
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      const active = chapterIndexAt(t);
      chaptersRef.current?.querySelectorAll('a').forEach((a, i) => {
        a.classList.toggle('is-active', i === active);
        if (i === active) a.setAttribute('aria-current', 'step');
        else a.removeAttribute('aria-current');
      });
      for (const beat of HERO_BEATS) {
        const el = beatEls[beat.id];
        if (!el) continue;
        const o = beatOpacity(t, beat);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 28}px)`;
        el.classList.toggle('is-live', o > 0.5);
        el.setAttribute('aria-hidden', o > 0.5 ? 'false' : 'true');
      }
    };

    /** Bucle de inercia: el video persigue la posición del scroll y se detiene al alcanzarla. */
    const tick = (now: number) => {
      const target = readTarget();
      const dt = last ? now - last : 16;
      last = now;
      shown = reduceMotion ? target : smoothToward(shown, target, dt);
      render(shown);
      raf = shown === target ? 0 : requestAnimationFrame(tick);
      if (!raf) last = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    for (const i of loadOrder(HERO_FRAME_COUNT)) {
      const img = new Image();
      img.src = frameUrl(i, set);
      img
        .decode()
        .then(() => {
          frames[i] = img;
          if (i === current || i === 0) draw(current);
        })
        .catch(() => {
          // Cuadro que no cargó: se dibuja el vecino más cercano que sí cargó.
        });
    }

    resize();
    render(shown);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} className="pl-hero" aria-label="Plany en Yucatán">
      {ANCHORS.map((a) => (
        <span
          key={a.id}
          id={a.id}
          className="pl-anchor"
          style={{ top: `calc((100% - 100vh) * ${beatAnchorProgress(beatById[a.beat])})` }}
        />
      ))}

      <div className="pl-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="pl-tint" />
        <div ref={veilRef} className="pl-veil" />

        <div ref={introRef} className="pl-beat pl-beat--intro">
          <span className="pl-kicker">Yucatán · México</span>
          <h1>Celebra donde el tiempo se detiene.</h1>
          <p className="pl-sub">Pedidas de mano · Despedidas de soltera · Cumpleaños</p>
          <a className="pl-boxbtn" href="#experiencias">
            Explorar
          </a>
        </div>

        <div ref={experienciasRef} className="pl-beat pl-beat--panel">
          <h2>Tres momentos, un lugar para cada uno.</h2>
          <ul className="pl-rows">
            {experiences.map((e) => (
              <li key={e.eventType}>
                <span className="pl-row-name">{e.name}</span>
                <span className="pl-row-meta">Desde {e.fromPrice}</span>
              </li>
            ))}
          </ul>
        </div>

        <div ref={lugaresRef} className="pl-beat pl-beat--panel">
          <h2>Bajo la superficie, otro mundo.</h2>
          <ul className="pl-rows">
            {places.map((p) => (
              <li key={p.type}>
                <span className="pl-row-name">{p.label}</span>
                <span className="pl-row-meta">{p.zones.join(' · ')}</span>
              </li>
            ))}
          </ul>
        </div>

        <div ref={veloRef} className="pl-beat pl-beat--velo">
          <h2>
            Una pregunta.
            <br />
            Un lugar.
          </h2>
        </div>

        <div ref={pasosRef} className="pl-beat pl-beat--steps">
          <span className="pl-small">Cómo funciona</span>
          <ol>
            {HOW_IT_WORKS.map((s, i) => (
              <li key={s.title}>
                <b>0{i + 1}</b>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div ref={finalRef} className="pl-beat pl-beat--final">
          <div>
            <h2>
              Tú solo dices sí.
              <br />
              Nosotros planeamos el resto.
            </h2>
            <div className="pl-btns">
              <a className="pl-pill pl-pill--light" href="#mapa">
                Ver lugares
              </a>
              <AppLink className="pl-pill" href={APP_ROUTES.plan}>
                Arma tu plan
              </AppLink>
            </div>
          </div>
        </div>

        <nav ref={chaptersRef} className="pl-chapters" aria-label="Capítulos">
          <ol>
            {HERO_CHAPTERS.map((c) => (
              <li key={c.href}>
                <a href={c.href}>{c.label}</a>
              </li>
            ))}
          </ol>
          <div className="pl-progress" aria-hidden="true">
            <b ref={barRef} />
          </div>
        </nav>
      </div>
    </section>
  );
}
