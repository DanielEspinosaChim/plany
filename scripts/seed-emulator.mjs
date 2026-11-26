// Carga datos DEMO en el Firebase Emulator (nunca en producción).
// Uso: con `npm run emulators` corriendo, ejecuta `npm run seed`.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';

import {
  DEMO_ADDONS,
  DEMO_EXPERIENCES,
  DEMO_VENUES,
} from '../src/features/catalog/demo-data.ts';

const PROJECT = 'demo-plany';
const AUTH = 'http://127.0.0.1:9099';
const ADMIN_EMAIL = 'admin@plany.test';
const ADMIN_PASS = process.env.SEED_ADMIN_PASSWORD ?? 'plany-demo-123';

const strip = ({ id: _id, ...rest }) => rest;

async function ensureAdminUser() {
  const url = `${AUTH}/identitytoolkit.googleapis.com/v1/accounts`;
  let r = await fetch(`${url}:signUp?key=demo`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS, returnSecureToken: true }),
  });
  if (!r.ok) {
    r = await fetch(`${url}:signInWithPassword?key=demo`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS, returnSecureToken: true }),
    });
  }
  if (!r.ok) throw new Error('No se pudo crear el admin demo en el emulador de Auth');
  return (await r.json()).localId;
}

const env = await initializeTestEnvironment({
  projectId: PROJECT,
  firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync('firestore.rules', 'utf8') },
});

const adminUid = await ensureAdminUser();

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  const now = new Date();
  for (const v of DEMO_VENUES) await setDoc(doc(db, 'venues', v.id), { ...strip(v), updatedAt: now });
  for (const e of DEMO_EXPERIENCES)
    await setDoc(doc(db, 'experiences', e.id), { ...strip(e), updatedAt: now });
  for (const a of DEMO_ADDONS) await setDoc(doc(db, 'addons', a.id), { ...strip(a), updatedAt: now });
  await setDoc(doc(db, 'users', adminUid), {
    displayName: 'Admin Plany',
    email: ADMIN_EMAIL,
    phone: '9990000000',
    role: 'admin',
    createdAt: now,
    updatedAt: now,
  });
});

await env.cleanup();
console.log(
  `Listo: ${DEMO_VENUES.length} lugares, ${DEMO_EXPERIENCES.length} experiencias, ${DEMO_ADDONS.length} extras.`,
);
console.log(`Admin demo: ${ADMIN_EMAIL} (contraseña: SEED_ADMIN_PASSWORD o la de por defecto del script)`);
