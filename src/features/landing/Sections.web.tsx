import { useEffect } from 'react';

import { MENU_LINKS } from './SiteMenu.web';
import { AppLink } from './AppLink.web';
import { APP_ROUTES } from './appRoutes';

/** Activa la aparición de los elementos con data-reveal cuando entran en pantalla. */
export function useReveal(): void {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="pl-footer">
      <div className="pl-footer-grid pl-small">
        <span>Plany — Yucatán, México</span>
        <div>
          <span className="pl-muted">Explora</span>
          <ul>
            {MENU_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
            <li>
              <AppLink href={APP_ROUTES.plan}>Arma tu plan</AppLink>
            </li>
            <li>
              <AppLink href={APP_ROUTES.contacto}>Contacto</AppLink>
            </li>
          </ul>
        </div>
        <div>
          <span className="pl-muted">Celebraciones</span>
          <ul>
            <li>Pedida de mano</li>
            <li>Despedida de soltera</li>
            <li>Cumpleaños</li>
          </ul>
        </div>
        <div>
          <span className="pl-muted">Dónde</span>
          <ul>
            <li>Mérida</li>
            <li>Valladolid</li>
            <li>Izamal</li>
            <li>Costa de Yucatán</li>
          </ul>
        </div>
      </div>
      <p className="pl-wordmark">plany</p>
      <div className="pl-legal pl-small pl-muted">
        <span>© {year} Plany</span>
        <a href="#top">Volver arriba</a>
      </div>
    </footer>
  );
}
