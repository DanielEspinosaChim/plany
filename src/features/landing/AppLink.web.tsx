import { router } from 'expo-router';
import type { MouseEvent, ReactNode, Ref } from 'react';

/** Enlace de la landing a una ruta de la app: navega con Expo Router sin recargar (conserva la sesión en memoria). */
export function AppLink({
  href,
  className,
  children,
  onClick,
  ref,
  tabIndex,
  style,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  ref?: Ref<HTMLAnchorElement>;
  tabIndex?: number;
  style?: React.CSSProperties;
}) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onClick?.();
    router.push(href as never);
  }
  return (
    <a ref={ref} href={href} className={className} onClick={handleClick} tabIndex={tabIndex} style={style}>
      {children}
    </a>
  );
}
