const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

/** 12000 → "$12,000 MXN" */
export function formatMXN(amount: number): string {
  return `$${fmt.format(Math.round(amount))} MXN`;
}
