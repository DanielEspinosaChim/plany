import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, setDoc, updateDoc, type Firestore } from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { DEMO_ADDONS, DEMO_EXPERIENCES, DEMO_VENUES } from '../../src/features/catalog/demo-data';
import {
  getVenueBySlug,
  listExperiences,
  listVenues,
} from '../../src/features/catalog/repo';

let env: RulesTestEnvironment;

const strip = <T extends { id: string }>({ id: _id, ...rest }: T) => rest;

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
    await setDoc(doc(db, 'users/admin'), { role: 'admin' });
    await setDoc(doc(db, 'users/ana'), { role: 'client' });
    for (const v of DEMO_VENUES) await setDoc(doc(db, 'venues', v.id), strip(v));
    await setDoc(doc(db, 'venues/oculto'), {
      ...strip(DEMO_VENUES[0]),
      name: 'Inactivo',
      slug: 'inactivo',
      active: false,
    });
    for (const e of DEMO_EXPERIENCES) await setDoc(doc(db, 'experiences', e.id), strip(e));
    await setDoc(doc(db, 'experiences/vieja'), { ...strip(DEMO_EXPERIENCES[0]), active: false });
    for (const a of DEMO_ADDONS) await setDoc(doc(db, 'addons', a.id), strip(a));
  });
});

afterAll(async () => {
  await env?.cleanup();
});

const anon = () => env.unauthenticatedContext().firestore() as unknown as Firestore;
const client = () => env.authenticatedContext('ana').firestore() as unknown as Firestore;
const admin = () => env.authenticatedContext('admin').firestore() as unknown as Firestore;

describe('repo de catálogo (lectura pública)', () => {
  it('C003-1 anónimo ve solo activos, destacados primero y luego por nombre', async () => {
    const venues = await listVenues(anon());
    expect(venues.map((v) => v.slug)).not.toContain('inactivo');
    expect(venues).toHaveLength(DEMO_VENUES.length);
    const firstNonFeatured = venues.findIndex((v) => !v.featured);
    expect(venues.slice(firstNonFeatured).every((v) => !v.featured)).toBe(true);
    const featuredNames = venues.filter((v) => v.featured).map((v) => v.name);
    expect(featuredNames).toEqual([...featuredNames].sort((a, b) => a.localeCompare(b, 'es')));
  });

  it('C003-2 filtra por zona y tipo; sin coincidencias devuelve vacío', async () => {
    const r = await listVenues(anon(), { zone: 'Valladolid', type: 'cenote' });
    expect(r.map((v) => v.slug)).toEqual(['cenote-valladolid']);
    expect(await listVenues(anon(), { zone: 'Tulum', type: 'cenote' })).toEqual([]);
  });

  it('C003-3 experiencias por tipo de evento, solo activas', async () => {
    const r = await listExperiences(anon(), 'pedida');
    expect(r).toHaveLength(1);
    expect(r[0].eventType).toBe('pedida');
    expect(r[0].active).toBe(true);
  });

  it('C003-7 slug inexistente o inactivo → null', async () => {
    expect(await getVenueBySlug(anon(), 'no-existe')).toBeNull();
    expect(await getVenueBySlug(anon(), 'inactivo')).toBeNull();
    expect(await getVenueBySlug(anon(), '../users')).toBeNull();
    expect((await getVenueBySlug(anon(), 'cenote-homun'))?.zone).toBe('Homún');
  });
});

describe('reglas de catálogo (escritura)', () => {
  const venue = strip(DEMO_VENUES[0]);

  it('C003-8 client y anónimo no escriben; admin sí', async () => {
    for (const db of [anon(), client()]) {
      await assertFails(setDoc(doc(db, 'venues/nuevo'), venue));
      await assertFails(updateDoc(doc(db, 'venues/cenote-homun'), { surcharge: 0 }));
      await assertFails(deleteDoc(doc(db, 'venues/cenote-homun')));
      await assertFails(setDoc(doc(db, 'experiences/x'), strip(DEMO_EXPERIENCES[0])));
      await assertFails(setDoc(doc(db, 'addons/x'), strip(DEMO_ADDONS[0])));
    }
    await assertSucceeds(setDoc(doc(admin(), 'venues/nuevo'), venue));
    await assertSucceeds(setDoc(doc(admin(), 'experiences/x'), strip(DEMO_EXPERIENCES[0])));
    await assertSucceeds(setDoc(doc(admin(), 'addons/x'), strip(DEMO_ADDONS[0])));
    await assertSucceeds(deleteDoc(doc(admin(), 'venues/nuevo')));
  });

  it('C003-9 admin no puede guardar datos inválidos', async () => {
    const db = admin();
    await assertFails(setDoc(doc(db, 'venues/a'), { ...venue, surcharge: -1 }));
    await assertFails(setDoc(doc(db, 'venues/b'), { ...venue, imageUrls: ['http://inseguro.com/x.jpg'] }));
    await assertFails(setDoc(doc(db, 'venues/c'), { ...venue, name: '' }));
    await assertFails(setDoc(doc(db, 'venues/d'), { ...venue, extra: 'campo' }));
    await assertFails(
      setDoc(doc(db, 'addons/e'), { ...strip(DEMO_ADDONS[0]), price: 12.5 }),
    );
    await assertSucceeds(
      setDoc(doc(db, 'venues/f'), { ...venue, imageUrls: ['https://cdn.ejemplo.com/a.jpg'] }),
    );
  });
});
