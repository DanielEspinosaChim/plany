export type ContactEnv = { whatsapp?: string; email?: string };

const EMAIL_RE = /^[^\s@?&#]+@[^\s@?&#]+\.[a-z]{2,}$/i;

/** Enlaces de contacto. Un canal sin variable o con valor inválido se omite (null). */
export function contactLinks(env: ContactEnv, message = 'Hola, quiero información sobre una celebración con Plany') {
  const digits = (env.whatsapp ?? '').replace(/\D/g, '');
  const email = (env.email ?? '').trim();
  return {
    whatsapp: digits.length >= 10 && digits.length <= 15 ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null,
    email: EMAIL_RE.test(email) ? `mailto:${email}?subject=${encodeURIComponent(message)}` : null,
  };
}

/** Expo solo inyecta EXPO_PUBLIC_* con acceso estático. */
export function contactEnv(): ContactEnv {
  return {
    whatsapp: process.env.EXPO_PUBLIC_CONTACT_WHATSAPP,
    email: process.env.EXPO_PUBLIC_CONTACT_EMAIL,
  };
}
