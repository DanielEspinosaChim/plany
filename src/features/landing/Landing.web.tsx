import { router } from 'expo-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useRef, useState, type MouseEvent } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { fromPrice } from '@/features/catalog/pricing';
import { listExperiences, listVenues } from '@/features/catalog/repo';
import { VENUE_TYPE_LABELS, type EventType, type Experience, type Venue } from '@/features/catalog/types';
import { initFirebase } from '@/lib/firebase';
import { formatMXN } from '@/lib/money';

import './landing.css';

gsap.registerPlugin(ScrollTrigger);

const MOMENTS: { type: EventType; n: string; title: string; text: string }[] = [
  { type: 'pedida', n: '01', title: 'Pedida de mano', text: 'Una pregunta bajo la luz que cae al cenote. Nosotros montamos todo; tú solo te arrodillas.' },
  { type: 'despedida', n: '02', title: 'Despedida de soltera', text: 'Haciendas, rooftops y playas para la última gran noche, con todo resuelto.' },
  { type: 'cumpleanos', n: '03', title: 'Cumpleaños', text: 'Otro año celebrado en un lugar que nadie más tiene en su álbum.' },
];

const STEPS = [
  { t: 'Elige el escenario', d: 'Cenotes, haciendas, hoteles con vista y playas de Yucatán.' },
  { t: 'Arma tu plan', d: 'Paquete, extras, fecha e invitados. El precio se calcula al momento.' },
  { t: 'Reserva', d: 'Apartas con un anticipo y confirmamos disponibilidad.' },
  { t: 'Te llamamos', d: 'Agenda una llamada con tu planner para afinar cada detalle.' },
];

const MANIFESTO =
  'Creemos que los momentos más importantes merecen escenarios que no se repiten: agua turquesa a veinte metros bajo tierra, muros de hacienda que guardan siglos, atardeceres sobre la selva. Nosotros nos encargamos del resto.';

export function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [venues, setVenues] = useState<Venue[] | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const { user, profile } = useAuth();

  // ---- datos reales de Firestore ----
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

  // ---- scroll suave + animaciones ----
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
      // Intro: cortina con la palabra, luego el título letra por letra
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .from('.pl-curtain-word span', { yPercent: 110, duration: 1, stagger: 0.06 })
        .to('.pl-curtain-count', { textContent: 100, snap: { textContent: 1 }, duration: 1.1, ease: 'power2.inOut' }, 0)
        .to('.pl-curtain-word span', { yPercent: -110, duration: 0.7, stagger: 0.04, ease: 'expo.in' }, '+=0.15')
        .to(curtain.current, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.3')
        .from('.pl-title .pl-char > span', { yPercent: 105, rotate: 6, duration: 1.4, stagger: 0.07 }, '-=0.7')
        .from('.pl-hero-fade', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, '-=1.1');
      gsap.set(curtain.current, { clipPath: 'inset(0 0 0% 0)' });

      if (reduce) return;

      // Hero: el título se encoge y se desvanece con el scroll
      gsap.to('.pl-title', {
        scale: 0.55,
        yPercent: -30,
        opacity: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: '.pl-hero', start: 'top top', end: 'bottom top', scrub: true },
      });

      // Cenote: el ojo de agua se abre hasta llenar la pantalla
      const cen = gsap.timeline({
        scrollTrigger: { trigger: '.pl-cenote', start: 'top top', end: '+=160%', scrub: 1, pin: true },
      });
      cen
        .to('.pl-hole', { clipPath: 'circle(80% at 50% 50%)', ease: 'power2.inOut' })
        .fromTo('.pl-cenote-text', { opacity: 0, y: 60 }, { opacity: 1, y: 0 }, 0.45)
        .to('.pl-hole', { scale: 1.15, ease: 'none' }, 0);

      // Manifiesto palabra por palabra
      gsap.to('.pl-word', {
        opacity: 1,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: '.pl-manifesto', start: 'top 75%', end: 'bottom 55%', scrub: true },
      });

      // Momentos: scroll horizontal fijado
      const track = document.querySelector<HTMLElement>('.pl-track')!;
      const dist = () => track.scrollWidth - window.innerWidth;
      const horiz = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: '.pl-moments',
          start: 'top top',
          end: () => `+=${dist()}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        },
      });
      gsap.utils.toArray<HTMLElement>('.pl-num').forEach((n) =>
        gsap.fromTo(n, { xPercent: 40 }, {
          xPercent: -20,
          ease: 'none',
          scrollTrigger: { trigger: n.parentElement!, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true },
        }),
      );

      // Línea de tiempo que se dibuja
      gsap.to('.pl-line', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.pl-timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.pl-step').forEach((s) =>
        gsap.to(s, { opacity: 1, scrollTrigger: { trigger: s, start: 'top 75%', end: 'top 45%', scrub: true } }),
      );

      // Marquesina infinita
      gsap.to('.pl-marquee', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    }, root);

    // Cursor propio
    const xTo = gsap.quickTo(cursor.current, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(cursor.current, 'y', { duration: 0.6, ease: 'power3' });
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 });
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 });
    const move = (e: globalThis.MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    };
    window.addEventListener('mousemove', move);

    // Menú fullscreen
    menuTl.current = gsap
      .timeline({ paused: true, defaults: { ease: 'expo.inOut' } })
      .to(menu.current, { clipPath: 'inset(0 0 0% 0)', duration: 1 })
      .from('.pl-menu-link span', { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, '-=0.45');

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

  // Tarjetas de lugares: se revelan y hacen parallax cuando llegan los datos
  useEffect(() => {
    if (!venues?.length) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.pl-card').forEach((card) => {
        const media = card.querySelector('.pl-card-media')!;
        const inner = card.querySelector('.pl-card-inner')!;
        gsap.to(media, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 85%' } });
        gsap.fromTo(inner, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      ScrollTrigger.refresh();
    }, root);
    return () => ctx.revert();
  }, [venues]);

  useEffect(() => {
    if (menuOpen) menuTl.current?.play();
    else menuTl.current?.reverse();
  }, [menuOpen]);

  // Transición de salida: la cortina sube y luego navega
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
    return x ? `Desde ${formatMXN(fromPrice(x.tiers))}` : 'Ver paquetes';
  };

  const accountHref = user ? '/cuenta/perfil' : '/login';
  const menuLinks = [
    { href: '/lugares', label: 'Lugares' },
    { href: '/experiencias', label: 'Experiencias' },
    { href: '/plan', label: 'Arma tu plan' },
    { href: user ? '/cuenta/reservas' : '/login', label: user ? 'Mis reservas' : 'Entrar' },
    ...(profile?.role === 'admin' ? [{ href: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <div className="pl" ref={root}>
      <div className="pl-cursor" ref={cursor}>
        <span>{cursorLabel}</span>
      </div>
      <div className="pl-dot" ref={dot} />

      <div className="pl-curtain" ref={curtain}>
        <div className="pl-curtain-word">
          {'Plany'.split('').map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
        <span className="pl-curtain-count">0</span>
      </div>

      <header className="pl-header">
        <a href="/" className="pl-logo" {...hover('Inicio')}>
          Plany
        </a>
        <button className={`pl-menu-btn ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen((o) => !o)} {...hover(menuOpen ? 'Cerrar' : 'Abrir')}>
          {menuOpen ? 'Cerrar' : 'Menú'} <i />
        </button>
      </header>

      <div className="pl-menu" ref={menu} aria-hidden={!menuOpen}>
        <nav>
          {menuLinks.map((l) => (
            <a key={l.href + l.label} href={l.href} className="pl-menu-link" onClick={go(l.href)} {...hover('Ir')}>
              <span>{l.label}</span>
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

      <div className="pl-scroller" ref={scroller}>
        <div ref={content}>
          {/* HERO */}
          <section className="pl-section pl-hero">
            <p className="pl-kicker pl-hero-fade">Pedidas · Despedidas · Cumpleaños — Yucatán</p>
            <h1 className="pl-title" aria-label="Plany">
              {'Plany'.split('').map((c, i) => (
                <span className="pl-char" key={i}>
                  <span>{c}</span>
                </span>
              ))}
            </h1>
            <div className="pl-hero-row">
              <p className="pl-lead pl-hero-fade">
                Celebraciones inolvidables en cenotes, haciendas y hoteles con vista. Tú eliges el momento; nosotros, todo lo demás.
              </p>
              <span className="pl-scroll-hint pl-hero-fade">
                Desliza <i />
              </span>
            </div>
          </section>

          {/* CENOTE */}
          <section className="pl-section pl-cenote">
            <div className="pl-hole" />
            <div className="pl-cenote-text">
              <p className="pl-kicker">Escenario 01 — Cenotes sagrados</p>
              <h2>
                Bajo la tierra,
                <br />
                el momento más alto.
              </h2>
            </div>
          </section>

          {/* MANIFIESTO */}
          <section className="pl-section pl-manifesto">
            <p className="pl-kicker">Manifiesto</p>
            <p>
              {MANIFESTO.split(' ').map((w, i) => (
                <span className="pl-word" key={i}>
                  {w}
                </span>
              ))}
            </p>
          </section>

          {/* MOMENTOS (horizontal) */}
          <section className="pl-section pl-moments">
            <div className="pl-track">
              <div className="pl-panel pl-panel-intro">
                <p className="pl-kicker">Tres momentos</p>
                <h2>Una vida, tres celebraciones.</h2>
                <p>Desliza →</p>
              </div>
              {MOMENTS.map((m) => (
                <div className="pl-panel" key={m.type}>
                  <span className="pl-num">{m.n}</span>
                  <div>
                    <p className="pl-kicker">{m.n} — {priceFor(m.type)}</p>
                    <h3>{m.title}</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 32, alignItems: 'flex-start' }}>
                    <p>{m.text}</p>
                    <a href={`/plan?evento=${m.type}`} className="pl-pill" onClick={go(`/plan?evento=${m.type}`)} {...hover('Armar')}>
                      Armar mi {m.title.toLowerCase()} →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* LUGARES (Firestore) */}
          <section className="pl-section">
            <div className="pl-venues-head">
              <div>
                <p className="pl-kicker">Escenarios disponibles</p>
                <h2 className="pl-h2">Lugares</h2>
              </div>
              <a href="/lugares" className="pl-pill dark" onClick={go('/lugares')} {...hover('Ver')}>
                Ver todos →
              </a>
            </div>
            {venues === null ? null : venues.length === 0 ? (
              <p className="pl-empty">Muy pronto, nuevos escenarios.</p>
            ) : (
              <div className="pl-grid">
                {venues.slice(0, 6).map((v) => (
                  <a key={v.id} href={`/lugares/${v.slug}`} className="pl-card" onClick={go(`/lugares/${v.slug}`)} {...hover('Ver')}>
                    <div className="pl-card-media">
                      <div className="pl-card-inner" style={v.imageUrls[0] ? { backgroundImage: `url("${encodeURI(v.imageUrls[0])}")` } : undefined}>
                        {v.imageUrls[0] ? null : <span className="pl-card-letter">{v.zone.charAt(0)}</span>}
                      </div>
                    </div>
                    <div className="pl-card-meta">
                      <div>
                        <span className="pl-kicker">
                          {VENUE_TYPE_LABELS[v.type]} · {v.zone}
                        </span>
                        <h3>{v.name}</h3>
                      </div>
                      <span className="pl-kicker">{v.capacity} pers.</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>

          {/* CÓMO FUNCIONA */}
          <section className="pl-section pl-steps">
            <div className="pl-steps-grid">
              <div className="pl-sticky">
                <p className="pl-kicker">Cómo funciona</p>
                <h2 className="pl-h2">Cuatro pasos, cero estrés.</h2>
              </div>
              <div className="pl-timeline">
                <span className="pl-line" />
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
                  Reserva tu momento — <em>Yucatán</em> — Reserva tu momento — <em>Plany</em> —&nbsp;
                </span>
              ))}
            </div>
            <div className="pl-cta-row">
              <p className="pl-lead" style={{ color: 'rgba(243,240,237,.75)' }}>
                Planes desde {experiences.length ? formatMXN(Math.min(...experiences.map((e) => fromPrice(e.tiers)))) : 'precios accesibles'} según la complejidad de tu celebración.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a href="/plan" className="pl-pill" onClick={go('/plan')} {...hover('Empezar')}>
                  Arma tu plan →
                </a>
                <a href="/cuenta/llamada" className="pl-pill" onClick={go('/cuenta/llamada')} {...hover('Agendar')}>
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
