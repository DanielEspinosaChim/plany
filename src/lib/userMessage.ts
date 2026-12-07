import { AuthError } from '@/features/auth/service';
import { BookingError } from '@/features/booking/service';
import { PricingError } from '@/features/catalog/pricing';

/** Solo los errores ya traducidos al español llegan a la UI; cualquier otro se cambia por el genérico. */
export function userMessage(e: unknown, fallback: string): string {
  if (e instanceof AuthError || e instanceof BookingError || e instanceof PricingError) return e.message;
  return fallback;
}
