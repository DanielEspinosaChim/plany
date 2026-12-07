/** Web: la landing se abre con carga completa para que su CSS global no conviva con la app en el stack. */
export function goHome(): void {
  window.location.assign('/');
}
