import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let env: RulesTestEnvironment;

const profile = (role = 'client', email = 'ana@mail.com') => ({
  displayName: 'Ana López',
  email,
  phone: '9991234567',
  role,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const ana = () => env.authenticatedContext('ana', { email: 'ana@mail.com' }).firestore();
const beto = () => env.authenticatedContext('beto', { email: 'beto@mail.com' }).firestore();
const admin = () => env.authenticatedContext('admin', { email: 'admin@mail.com' }).firestore();

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-plany',
    firestore: { rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/ana'), { ...profile(), createdAt: 1, updatedAt: 1 });
    await setDoc(doc(db, 'users/admin'), {
      ...profile('admin', 'admin@mail.com'),
      createdAt: 1,
      updatedAt: 1,
    });
  });
});

afterAll(async () => {
  await env?.cleanup();
});

describe('reglas users', () => {
  it('C002-1 el usuario crea su propio perfil como client', async () => {
    await assertSucceeds(setDoc(doc(beto(), 'users/beto'), profile('client', 'beto@mail.com')));
  });

  it('C002-7 nadie se crea como admin ni se asciende a sí mismo', async () => {
    await assertFails(setDoc(doc(beto(), 'users/beto'), profile('admin', 'beto@mail.com')));
    await assertFails(updateDoc(doc(ana(), 'users/ana'), { role: 'admin' }));
  });

  it('C002-8 un client no lee el perfil de otro; admin sí', async () => {
    await assertFails(getDoc(doc(beto(), 'users/ana')));
    await assertSucceeds(getDoc(doc(ana(), 'users/ana')));
    await assertSucceeds(getDoc(doc(admin(), 'users/ana')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/ana')));
  });

  it('C002-8 un client no crea perfiles a nombre de otro uid', async () => {
    await assertFails(setDoc(doc(beto(), 'users/otro'), profile('client', 'beto@mail.com')));
  });

  it('C002-10 el dueño edita nombre y teléfono, pero no email ni createdAt', async () => {
    await assertSucceeds(
      updateDoc(doc(ana(), 'users/ana'), {
        displayName: 'Ana L.',
        phone: '9990000000',
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      updateDoc(doc(ana(), 'users/ana'), { email: 'x@mail.com', updatedAt: serverTimestamp() }),
    );
    await assertFails(updateDoc(doc(ana(), 'users/ana'), { createdAt: serverTimestamp() }));
    await assertFails(
      updateDoc(doc(ana(), 'users/ana'), { phone: '123', updatedAt: serverTimestamp() }),
    );
  });

  it('C010-12 un admin no puede quitarse el rol a sí mismo', async () => {
    await assertFails(updateDoc(doc(admin(), 'users/admin'), { role: 'client' }));
  });

  it('admin puede promover a un usuario', async () => {
    await assertSucceeds(updateDoc(doc(admin(), 'users/ana'), { role: 'admin' }));
  });

  it('C002-11 perfil creado con Google puede tener teléfono vacío, pero no inválido', async () => {
    await assertSucceeds(
      setDoc(doc(beto(), 'users/beto'), { ...profile('client', 'beto@mail.com'), phone: '' }),
    );
    await assertFails(
      setDoc(doc(beto(), 'users/beto2'), { ...profile('client', 'beto@mail.com'), phone: '12' }),
    );
  });
});
