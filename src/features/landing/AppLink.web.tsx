import type { CSSProperties, ReactNode, Ref } from 'react';

/**
 * Enlace de la landing a una ruta de la app con carga completa de página.
 * No usa router.push: Expo Router dejaría la landing montada debajo y su CSS global
 * (#root/body liberados para el video-scroll) deja la pantalla nueva en blanco.
 * La sesión de Firebase persiste en el navegador, así que no se pierde.
 */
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
  style?: CSSProperties;
}) {
  return (
    <a ref={ref} href={href} className={className} onClick={onClick} tabIndex={tabIndex} style={style}>
      {children}
    </a>
  );
}
