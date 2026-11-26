import { router } from 'expo-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { VENUE_TONE } from '@/features/catalog/components/VenueCard';
import { BODA, LOCAL, MOMENT_PHOTOS, venuePhoto } from '@/features/catalog/photos';
import { fromPrice } from '@/features/catalog/pricing';
import { listExperiences, listVenues } from '@/features/catalog/repo';
import { VENUE_TYPE_LABELS, type EventType, type Experience, type Venue, type VenueType } from '@/features/catalog/types';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';

import './landing.css';

gsap.registerPlugin(ScrollTrigger);

/** Tarjetas flotantes del hero (posición, tamaño, giro, profundidad del parallax). */
const FLOATS: { x: number; y: number; w: number; r: number; d: number; type: VenueType; tag: string; label: string }[] = [
  { x: 6, y: 9, w: 17, r: -9, d: 0.6, type: 'cenote', tag: 'Escenario', label: 'Cenote' },
  { x: 30, y: 6, w: 8, r: 4, d: 1.2, type: 'hacienda', tag: 'Izamal', label: 'Amarillo' },
  { x: 44, y: 2, w: 10, r: -2, d: 0.9, type: 'hotel', tag: 'Atardecer', label: 'Rooftop' },
  { x: 76, y: 7, w: 19, r: 8, d: 0.5, type: 'hacienda', tag: 'Escenario', label: 'Hacienda' },
  { x: 8, y: 56, w: 11, r: 7, d: 1.1, type: 'playa', tag: 'Progreso', label: 'Mar' },
  { x: 78, y: 52, w: 15, r: -6, d: 0.7, type: 'cenote', tag: 'Homún', label: 'Caverna' },
  { x: 47, y: 80, w: 9, r: 10, d: 1.4, type: 'rooftop', tag: 'Mérida', label: 'Noche' },
  { x: 70, y: 80, w: 16, r: 3, d: 0.8, type: 'hotel', tag: 'Tulum', label: 'Selva' },
];

const MOMENTS: { type: EventType; n: string; a: string; b: string; text: string; cls: string }[] = [
  { type: 'pedida', n: '01', a: 'Pedida', b: 'de mano', text: 'Una pregunta bajo la luz que cae al cenote. Nosotros montamos todo; tú solo te arrodillas.', cls: 'p1' },
  { type: 'despedida', n: '02', a: 'Despedida', b: 'de soltera', text: 'Haciendas, rooftops y playas para la última gran noche, con todo resuelto.', cls: 'p2' },
  { type: 'cumpleanos', n: '03', a: 'Cumple', b: 'años', text: 'Otro año celebrado en un lugar que nadie más tiene en su álbum.', cls: 'p3' },
];

const STEPS = [
  { t: 'Elige el escenario', d: 'Cenotes, haciendas, hoteles con vista y playas de Yucatán.' },
  { t: 'Arma tu plan', d: 'Paquete, extras, fecha e invitados. El precio se calcula al momento.' },
  { t: 'Aparta tu fecha', d: 'Reservas con anticipo y bloqueamos el lugar para ti.' },
  { t: 'Te llamamos', d: 'Agenda una llamada con tu planner para afinar cada detalle.' },
];

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [venues, setVenues] = useState<Venue[] | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const { user, profile } = useAuth();

  useEffect(() => {
    let alive = true;
    try {
      const { db } = initFirebase();
      listVenues(db).then((v) => alive && setVenues(v), () => alive && setVenues([]));
      listExperiences(db).then((x) => alive && setExperiences(x), () => undefined);
    } catch {
      Promise.resolve().then(() => alive && setVenues([]));
    }
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wrapper = scroller.current!;
    ScrollTrigger.defaults({ scroller: wrapper });
    const lenis = reduce ? null : new Lenis({ wrapper, content: content.current!, lerp: 0.085 });
    const raf = (t: number) => lenis?.raf(t * 1000);
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // Intro: cortina terracota con contador, luego las tarjetas salen del centro
      gsap.set('.pl-curtain', { clipPath: 'inset(0 0 0% 0)' });
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .from('.pl-curtain-word span', { yPercent: 110, duration: 0.9, stagger: 0.05 })
        .to('.pl-curtain-count', { textContent: 100, snap: { textContent: 1 }, duration: 1, ease: 'power2.inOut' }, 0)
        .to('.pl-curtain-word span', { yPercent: -110, duration: 0.6, stagger: 0.03, ease: 'expo.in' }, '+=0.1')
        .to('.pl-curtain', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.25')
        .from('.pl-title .pl-char > span', { yPercent: 110, duration: 1.3, stagger: 0.06 }, '-=0.6')
        .from(
          '.pl-float',
          {
            left: '50%',
            top: '50%',
            xPercent: -50,
            yPercent: -50,
            scale: 0.2,
            rotate: 0,
            opacity: 0,
            duration: 1.8,
            stagger: { each: 0.06, from: 'random' },
          },
          '-=1.2',
        )
        .from('.pl-hero-fade', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, '-=1.4');

      if (reduce) return;

      // Hero: al hacer scroll las tarjetas se abren hacia afuera y el título hace zoom
      const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.pl-hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.utils.toArray<HTMLElement>('.pl-float').forEach((el) => {
        const d = Number(el.dataset.depth);
        const dirX = el.offsetLeft + el.offsetWidth / 2 < window.innerWidth / 2 ? -1 : 1;
        heroTl.to(el, { x: dirX * 260 * d, y: -320 * d, rotate: `+=${dirX * 18}`, opacity: 0, ease: 'none' }, 0);
      });
      heroTl.to('.pl-hero-center', { scale: 1.25, opacity: 0, ease: 'none' }, 0);

      // Statement: líneas con máscara
      gsap.utils.toArray<HTMLElement>('.pl-line > span').forEach((s) =>
        gsap.from(s, { yPercent: 110, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 90%' } }),
      );
      gsap.fromTo('.pl-photo', { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.pl-statement', start: 'top 85%', end: 'center center', scrub: true } });
      gsap.fromTo('.pl-photo img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.pl-statement', start: 'top bottom', end: 'bottom top', scrub: true } });

      // Momentos: horizontal fijado
      const track = document.querySelector<HTMLElement>('.pl-track')!;
      const dist = () => track.scrollWidth - window.innerWidth;
      const horiz = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: { trigger: '.pl-moments', start: 'top top', end: () => `+=${dist()}`, scrub: 1, pin: true, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>('.pl-num').forEach((n) =>
        gsap.fromTo(n, { xPercent: 50 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: n.parentElement!, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true } }),
      );
      gsap.utils.toArray<HTMLElement>('.pl-panel h3').forEach((h) =>
        gsap.from(h, { yPercent: 40, opacity: 0, ease: 'expo.out', duration: 1.2, scrollTrigger: { trigger: h.closest('.pl-panel')!, containerAnimation: horiz, start: 'left 60%' } }),
      );

      // Pasos: la línea se dibuja
      gsap.to('.pl-tl', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.pl-timeline', start: 'top 70%', end: 'bottom 60%', scrub: true } });
      gsap.utils.toArray<HTMLElement>('.pl-step').forEach((s) =>
        gsap.to(s, { opacity: 1, scrollTrigger: { trigger: s, start: 'top 78%', end: 'top 48%', scrub: true } }),
      );

      gsap.to('.pl-marquee', { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });

      // Barra fija: aparece al pasar el wordmark
      ScrollTrigger.create({
        trigger: '.pl-belle-split',
        start: 'top 64px',
        onEnter: () => document.querySelector('.pl-header')?.classList.add('is-on'),
        onLeaveBack: () => document.querySelector('.pl-header')?.classList.remove('is-on'),
      });
    }, root);

    // Cursor + parallax de las tarjetas con el mouse
    const xTo = gsap.quickTo(cursor.current, 'x', { duration: 0.55, ease: 'power3' });
    const yTo = gsap.quickTo(cursor.current, 'y', { duration: 0.55, ease: 'power3' });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const floats = gsap.utils.toArray<HTMLElement>('.pl-float-move');
    const fx = floats.map((el) => gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }));
    const fy = floats.map((el) => gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }));
    const move = (e: globalThis.MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      floats.forEach((el, i) => {
        const d = Number(el.dataset.depth);
        fx[i](nx * -60 * d);
        fy[i](ny * -40 * d);
      });
    };
    window.addEventListener('mousemove', move);

    menuTl.current = gsap
      .timeline({ paused: true, defaults: { ease: 'expo.inOut' } })
      .fromTo(menu.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1 })
      .fromTo('.pl-menu-link span', { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, '-=0.45');

    return () => {
      window.removeEventListener('mousemove', move);
      ctx.revert();
      menuTl.current?.kill();
      if (lenis) {
        gsap.ticker.remove(raf);
        lenis.destroy();
      }
      ScrollTrigger.defaults({ scroller: window });
    };
  }, []);

  // Tarjetas de lugares: revelado con máscara + parallax interno
  useEffect(() => {
    if (!venues?.length) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.pl-card').forEach((card, i) => {
        gsap.to(card, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, delay: (i % 3) * 0.12, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 88%' } });
        gsap.fromTo(card.querySelector('.pl-card-inner'), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      ScrollTrigger.refresh();
    }, root);
    return () => ctx.revert();
  }, [venues]);

  useEffect(() => {
    if (menuOpen) menuTl.current?.play();
    else menuTl.current?.reverse();
  }, [menuOpen]);

  const go = (href: string) => (e: MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    gsap
      .timeline({ onComplete: () => router.push(href as never) })
      .set('.pl-curtain', { clipPath: 'inset(100% 0 0 0)' })
      .set('.pl-curtain-word span, .pl-curtain-count', { opacity: 0 })
      .to('.pl-curtain', { clipPath: 'inset(0% 0 0 0)', duration: 0.8, ease: 'expo.inOut' });
  };

  const hover = (label: string) => ({
    onMouseEnter: () => {
      cursor.current?.classList.add('is-hover');
      setCursorLabel(label);
    },
    onMouseLeave: () => {
      cursor.current?.classList.remove('is-hover');
      setCursorLabel('');
    },
  });

  const priceFor = (t: EventType) => {
    const x = experiences.find((e) => e.eventType === t);
    return x ? `desde ${formatMXN(fromPrice(x.tiers))}` : 'ver paquetes';
  };
  const minPrice = experiences.length ? formatMXN(Math.min(...experiences.map((e) => fromPrice(e.tiers)))) : null;

  const accountHref = user ? '/cuenta/perfil' : '/login';
  const menuLinks = [
    { href: '/lugares', label: 'Lugares' },
    { href: '/experiencias', label: 'Experiencias' },
    { href: '/plan', label: 'Arma tu plan' },
    { href: user ? '/cuenta/reservas' : '/login', label: user ? 'Mis reservas' : 'Entrar' },
    ...(profile?.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];

  const bg = (url: string | undefined, type: VenueType): CSSProperties =>
    url ? { backgroundImage: `url("${encodeURI(url)}")` } : { background: VENUE_TONE[type] };

  return (
    <div className="pl" ref={root}>
      <div className="pl-cursor" ref={cursor}>
        <span>{cursorLabel}</span>
      </div>
      <div className="pl-dot" ref={dot} />

      <div className="pl-curtain">
        <div className="pl-curtain-word">
          {'Plany'.split('').map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
        <span className="pl-curtain-count">0</span>
      </div>

      <header className="pl-header">
        <button onClick={() => setMenuOpen((o) => !o)} aria-label="Menú" {...hover(menuOpen ? 'Cerrar' : 'Menú')}>
          <span className="pl-burger" />
        </button>
        <a href="/" className="pl-header-word">PLANY</a>
        <a href="/plan" className="pl-header-cta" onClick={go('/plan')} {...hover('Empezar')}>
          Arma tu plan
        </a>
      </header>

      <div className="pl-menu" ref={menu} aria-hidden={!menuOpen}>
        <div className="pl-menu-photo" style={{ backgroundImage: `url("${BODA.noviaCascada}")` }} />
        <div className="pl-menu-panel">
          <div className="pl-menu-top">
            <span className="pl-menu-word">PLANY</span>
            <button className="pl-menu-close" onClick={() => setMenuOpen(false)} {...hover('Cerrar')}>
              Cerrar ✕
            </button>
          </div>
          <nav>
            {menuLinks.map((l, i) => (
              <a key={l.href + l.label} href={l.href} className="pl-menu-link" onClick={go(l.href)} {...hover('Ir')}>
                <span>
                  <small>0{i + 1}</small>
                  {l.label}
                </span>
              </a>
            ))}
          </nav>
          <div className="pl-menu-foot">
            <span>Yucatán, México</span>
            <a href={accountHref} onClick={go(accountHref)}>
              {user ? profile?.displayName ?? 'Mi cuenta' : 'Crear cuenta'}
            </a>
          </div>
        </div>
      </div>

      <div className="pl-scroller" ref={scroller}>
        <div ref={content}>
          {/* HERO — estilo Belle Photo: barra blanca, wordmark serif gigante, díptico de fotos */}
          <section className="pl-hero pl-belle">
            <nav className="pl-belle-nav">
              <button onClick={() => setMenuOpen((o) => !o)} aria-label="Menú" {...hover('Menú')}>
                <span className="pl-burger" />
              </button>
              <div className="pl-belle-links">
                {[
                  ['/lugares', 'Lugares'],
                  ['/experiencias', 'Experiencias'],
                  ['/plan', 'Arma tu plan'],
                  [user ? '/cuenta/reservas' : '/login', user ? 'Mis reservas' : 'Entrar'],
                  [user ? '/cuenta/llamada' : '/login', 'Contacto'],
                ].map(([h, label]) => (
                  <a key={label} href={h} onClick={go(h)} {...hover('Ir')}>
                    {label}
                  </a>
                ))}
              </div>
            </nav>
            <h1 className="pl-title pl-belle-word" aria-label="Plany">
              {'PLANY'.split('').map((c, i) => (
                <span className="pl-char" key={i}>
                  <span>{c}</span>
                </span>
              ))}
            </h1>
            <div className="pl-belle-split">
              <div className="pl-belle-img" style={{ backgroundImage: `url("${BODA.noviaSonrie}")` }} />
              <div className="pl-belle-img" style={{ backgroundImage: `url("${BODA.besoAnillo}")` }} />
              <div className="pl-belle-center pl-hero-fade">
                <span className="pl-belle-mono">P</span>
                <p className="pl-belle-tag">Donde el amor encuentra su lugar.</p>
                <a href="/plan" className="pl-pill solid" onClick={go('/plan')} {...hover('Empezar')}>
                  Arma tu plan →
                </a>
              </div>
            </div>
          </section>

          {/* STATEMENT */}
          <section className="pl-section pl-light">
            <div className="pl-statement">
              <div>
                <p className="pl-kicker">Escenario 01 — Cenotes sagrados</p>
                <h2 className="pl-big">
                  <span className="pl-line"><span><i>Bajo</i> la tierra,</span></span>
                  <span className="pl-line"><span>el momento</span></span>
                  <span className="pl-line"><span><i>más</i> alto.</span></span>
                </h2>
                <p className="pl-body">
                  Agua turquesa a veinte metros bajo tierra, muros de hacienda que guardan siglos, atardeceres sobre la selva. Tú eliges el momento; nosotros nos encargamos de todo lo demás.
                </p>
              </div>
              <figure className="pl-photo">
                <img src={LOCAL.cenoteSuytun} alt="Cenote Suytun, Valladolid" loading="lazy" />
                <figcaption>Cenote Suytun — foto: Daniel Lobo, CC BY 2.0</figcaption>
              </figure>
            </div>
          </section>

          {/* MOMENTOS */}
          <section className="pl-section pl-moments">
            <div className="pl-track">
              <div className="pl-panel p0">
                <p className="pl-kicker">Tres momentos</p>
                <h2>
                  Una vida, <i>tres</i> celebra&shy;ciones.
                </h2>
                <p>Desliza →</p>
              </div>
              {MOMENTS.map((m) => (
                <div className={`pl-panel pl-panel-photo ${m.cls}`} key={m.type}>
                  <div className="pl-panel-bg" style={{ backgroundImage: `url("${MOMENT_PHOTOS[m.type]}")` }} />
                  <span className="pl-num">{m.n}</span>
                  <div>
                    <span className="pl-price">{priceFor(m.type)}</span>
                    <h3>
                      {m.a} <i>{m.b}</i>
                    </h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'flex-start', position: 'relative' }}>
                    <p>{m.text}</p>
                    <a href={`/plan?evento=${m.type}`} className="pl-pill" onClick={go(`/plan?evento=${m.type}`)} {...hover('Armar')}>
                      Armar este momento →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* LUGARES */}
          <section className="pl-section pl-light">
            <div className="pl-venues-head">
              <div>
                <p className="pl-kicker">Escenarios disponibles</p>
                <h2 className="pl-h2">
                  <i>Lugares</i>
                </h2>
              </div>
              <a href="/lugares" className="pl-pill dark" onClick={go('/lugares')} {...hover('Ver')}>
                Ver todos →
              </a>
            </div>
            {venues === null ? null : venues.length === 0 ? (
              <p className="pl-empty">Muy pronto, nuevos escenarios.</p>
            ) : (
              <div className="pl-frame">
                {venues.slice(0, 6).map((v) => (
                  <a key={v.id} href={`/lugares/${v.slug}`} className="pl-card" onClick={go(`/lugares/${v.slug}`)} {...hover('Ver')}>
                    <div className="pl-card-inner" style={{ backgroundImage: `url("${encodeURI(venuePhoto(v))}")` }} />
                    <div className="pl-card-top">
                      <span className="pl-chip">{v.zone}</span>
                      <span className="pl-chip">{v.capacity} pers.</span>
                    </div>
                    <div className="pl-card-meta">
                      <i>{VENUE_TYPE_LABELS[v.type]}</i>
                      <h3>{v.name}</h3>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>

          {/* PASOS */}
          <section className="pl-section pl-steps">
            <div className="pl-steps-grid">
              <div className="pl-sticky">
                <p className="pl-kicker">Cómo funciona</p>
                <h2 className="pl-h2">
                  Cuatro <i>pasos</i>
                </h2>
              </div>
              <div className="pl-timeline">
                <span className="pl-tl" />
                {STEPS.map((s, i) => (
                  <div className="pl-step" key={s.t}>
                    <b>0{i + 1}</b>
                    <h4>{s.t}</h4>
                    <p>{s.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="pl-section pl-cta">
            <div className="pl-marquee" aria-hidden>
              {[0, 1].map((k) => (
                <span key={k}>
                  Reserva tu momento <i>—</i> Yucatán <i>—</i> Reserva tu momento <i>—</i> Plany <i>—</i>&nbsp;
                </span>
              ))}
            </div>
            <div className="pl-cta-row">
              <p>{minPrice ? `Planes desde ${minPrice}, según la complejidad de tu celebración.` : 'Planes a la medida de tu celebración y tu presupuesto.'}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href="/plan" className="pl-pill" onClick={go('/plan')} {...hover('Empezar')}>
                  Arma tu plan →
                </a>
                <a href={user ? '/cuenta/llamada' : '/login'} className="pl-pill" onClick={go(user ? '/cuenta/llamada' : '/login')} {...hover('Agendar')}>
                  Agenda una llamada
                </a>
              </div>
            </div>
          </section>

          <footer className="pl-footer">
            <span>© {new Date().getFullYear()} Plany</span>
            <span>Cenotes · Haciendas · Hoteles con vista</span>
            <a href={accountHref} onClick={go(accountHref)}>
              {user ? 'Mi cuenta' : 'Entrar'}
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
