import { useEffect, useRef, useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';

import { AppLink } from './AppLink.web';
import { APP_ROUTES } from './appRoutes';

export const MENU_LINKS = [
  { href: '#experiencias', label: 'Experiencias' },
  { href: '#mapa', label: 'Lugares' },
  { href: '#como-funciona', label: 'Cómo funciona' },
] as const;

export function SiteMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isOverVideo, setIsOverVideo] = useState(true);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  // Sobre el video el header es blanco; al pasar al cierre blanco cambia a negro para seguir legible.
  useEffect(() => {
    const hero = document.querySelector('.pl-hero');
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setIsOverVideo(entry.isIntersecting), {
      rootMargin: '0px 0px -95% 0px',
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const opener = openBtnRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);
  const { user } = useAuth();
  const account = user ? { href: APP_ROUTES.cuenta, label: 'Mi cuenta' } : { href: APP_ROUTES.login, label: 'Entrar' };
  const appLinks = [{ href: APP_ROUTES.plan, label: 'Arma tu plan' }, { href: APP_ROUTES.contacto, label: 'Contacto' }, account];

  return (
    <>
      <header className={`pl-header${isOverVideo ? '' : ' is-dark'}`}>
        <a href="#top" className="pl-logo" aria-label="Plany, inicio">
          plany
        </a>
        <nav className="pl-nav" aria-label="Principal">
          {MENU_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <AppLink href={account.href}>{account.label}</AppLink>
          <AppLink href={APP_ROUTES.plan} className="pl-pill">
            Reservar
          </AppLink>
          <button
            ref={openBtnRef}
            type="button"
            className="pl-burger"
            aria-label="Abrir menú"
            aria-expanded={isOpen}
            aria-controls="pl-menu"
            onClick={() => setIsOpen(true)}
          >
            <i aria-hidden="true" />
          </button>
        </nav>
      </header>

      <div
        id="pl-menu"
        className={`pl-menu${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        aria-hidden={!isOpen}
      >
        <div className="pl-menu-top">
          <span className="pl-logo">plany</span>
          <button type="button" className="pl-small" onClick={close}>
            Cerrar
          </button>
        </div>
        <ul className="pl-menu-list">
          {MENU_LINKS.map((link, i) => (
            <li key={link.href}>
              <a
                ref={i === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={close}
                tabIndex={isOpen ? 0 : -1}
                style={{ transitionDelay: isOpen ? `${120 + i * 60}ms` : '0ms' }}
              >
                {link.label}
              </a>
            </li>
          ))}
          {appLinks.map((link, i) => (
            <li key={link.href}>
              <AppLink
                href={link.href}
                onClick={close}
                tabIndex={isOpen ? 0 : -1}
                style={{ transitionDelay: isOpen ? `${120 + (MENU_LINKS.length + i) * 60}ms` : '0ms' }}
              >
                {link.label}
              </AppLink>
            </li>
          ))}
        </ul>
        <div className="pl-menu-foot pl-small pl-muted">
          <span>Yucatán, México</span>
          <span>Pedidas · Despedidas · Cumpleaños</span>
        </div>
      </div>
    </>
  );
}
