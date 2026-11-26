import {
  assertFails,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-plany',
    firestore: { rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8') },
  });
});

afterAll(async () => {
  await env?.cleanup();
});

describe('reglas base', () => {
  it('C001-6 anónimo no puede leer ni escribir en una colección cualquiera', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'cualquier/doc')));
    await assertFails(setDoc(doc(db, 'cualquier/doc'), { a: 1 }));
  });

  it('C001-6 usuario autenticado tampoco accede a una colección sin regla', async () => {
    const db = env.authenticatedContext('uid-1').firestore();
    await assertFails(getDoc(doc(db, 'cualquier/doc')));
    await assertFails(setDoc(doc(db, 'cualquier/doc'), { a: 1 }));
  });
});
