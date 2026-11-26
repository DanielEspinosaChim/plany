import { z } from 'zod';

const displayName = z.string().trim().min(2, 'Escribe tu nombre').max(80, 'Máximo 80 caracteres');
const phone = z.string().regex(/^[0-9]{10}$/, 'Teléfono de 10 dígitos');
const email = z.email('Correo inválido');

export const registerSchema = z.object({
  displayName,
  email,
  phone,
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Escribe tu contraseña'),
});

export const resetSchema = z.object({ email });

export const profileSchema = z.object({ displayName, phone });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;

export type FieldErrors = Partial<Record<string, string>>;

/** Valida y devuelve datos limpios o errores por campo (primer mensaje). */
export function validate<T>(
  schema: z.ZodType<T>,
  input: unknown,
): { ok: true; data: T } | { ok: false; errors: FieldErrors } {
  const r = schema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const errors: FieldErrors = {};
  for (const issue of r.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}
