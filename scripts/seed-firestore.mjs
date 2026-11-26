// Carga el catálogo de ejemplo en el proyecto REAL de Firebase (.env).
// Entra con una cuenta que ya tenga role "admin": las reglas solo dejan escribir al admin.
// Uso (PowerShell):  npm run seed:real
// Pide correo y contraseña en la terminal; no se guardan en ningún lado.
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'firebase/firestore';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

import {
  DEMO_ADDONS,
  DEMO_EXPERIENCES,
  DEMO_VENUES,
} from '../src/features/catalog/demo-data.ts';

process.loadEnvFile('.env');
const e = process.env;
if (e.EXPO_PUBLIC_USE_EMULATOR === 'true') throw new Error('Este script es solo para el proyecto real');

const app = initializeApp({
  apiKey: e.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: e.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: e.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: e.EXPO_PUBLIC_FIREBASE_APP_ID,
});

const rl = createInterface({ input: stdin, output: stdout });
const email = e.SEED_EMAIL ?? (await rl.question('Correo admin: '));
const password = e.SEED_PASSWORD ?? (await rl.question('Contraseña: '));
rl.close();

const { user } = await signInWithEmailAndPassword(getAuth(app), email.trim(), password);
const db = getFirestore(app);
const me = await getDoc(doc(db, 'users', user.uid));
if (me.data()?.role !== 'admin') {
  console.error(`Tu usuario (${user.uid}) no es admin. Cambia role a "admin" en Firestore y reintenta.`);
  process.exit(1);
}

const strip = ({ id: _id, ...rest }) => ({ ...rest, updatedAt: serverTimestamp() });
for (const v of DEMO_VENUES) await setDoc(doc(db, 'venues', v.id), strip(v));
for (const x of DEMO_EXPERIENCES) await setDoc(doc(db, 'experiences', x.id), strip(x));
for (const a of DEMO_ADDONS) await setDoc(doc(db, 'addons', a.id), strip(a));

console.log(
  `Listo en ${e.EXPO_PUBLIC_FIREBASE_PROJECT_ID}: ${DEMO_VENUES.length} lugares, ${DEMO_EXPERIENCES.length} experiencias, ${DEMO_ADDONS.length} extras.`,
);
process.exit(0);
