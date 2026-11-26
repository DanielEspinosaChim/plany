import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let env: RulesTestEnvironment;
const ana = () => env.authenticatedContext('ana').firestore() as unknown as Firestore;
const beto = () => env.authenticatedContext('beto').firestore() as unknown as Firestore;
const admin = () => env.authenticatedContext('admin').firestore() as unknown as Firestore;

const cartItem = () => ({
  eventType: 'pedida',
  experienceId: 'pedida',
  tierId: 'romantico',
  venueId: 'cenote-valladolid',
  addonIds: ['fotografo'],
  date: '2026-12-12',
  guests: 10,
  createdAt: serverTimestamp(),
});

const booking = (uid: string, over = {}) => ({
  uid,
  customerName: 'Ana',
  customerEmail: 'ana@mail.com',
  customerPhone: '9991234567',
  eventType: 'pedida',
  experienceId: 'pedida',
  experienceName: 'Pedida de mano',
  tierId: 'romantico',
  tierName: 'Romántico',
  venueId: 'cenote-valladolid',
  venueName: 'Cenote',
  addonIds: [],
  addonNames: [],
  date: '2026-12-12',
  guests: 10,
  subtotal: 8000,
  deposit: 2400,
  status: 'pendiente_anticipo',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

async function book(db: Firestore, uid: string, id: string, over = {}) {
  const b = booking(uid, over);
  const batch = writeBatch(db);
  batch.set(doc(db, 'bookings', id), b);
  batch.set(doc(db, 'venueDays', `${b.venueId}_${b.date}`), { bookingId: id });
  return batch.commit();
}

const call = (uid: string, over = {}) => ({
  uid,
  name: 'Ana',
  phone: '9991234567',
  email: 'ana@mail.com',
  date: '2026-12-01',
  slot: '10:00',
  topic: 'Pedida en cenote',
  status: 'pendiente',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

async function schedule(db: Firestore, uid: string, id: string, over = {}) {
  const c = call(uid, over);
  const batch = writeBatch(db);
  batch.set(doc(db, 'calls', id), c);
  batch.set(doc(db, 'callSlots', `${c.date}_${c.slot}`), { callId: id });
  return batch.commit();
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-plany',
    firestore: { rules: readFileSync(resolve(__dirname, '../../firestore.rules'), 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'users/admin'), { role: 'admin' });
    await setDoc(doc(ctx.firestore(), 'users/ana'), { role: 'client' });
  });
});

afterAll(async () => {
  await env?.cleanup();
});

describe('carrito', () => {
  it('C006-5 solo el dueño agrega y lee su carrito; datos inválidos se rechazan', async () => {
    await assertSucceeds(addDoc(collection(ana(), 'users/ana/cart'), cartItem()));
    await assertFails(addDoc(collection(beto(), 'users/ana/cart'), cartItem()));
    await assertFails(addDoc(collection(ana(), 'users/ana/cart'), { ...cartItem(), guests: 0 }));
    await assertFails(addDoc(collection(ana(), 'users/ana/cart'), { ...cartItem(), price: 1 }));
  });
});

describe('reservas', () => {
  it('C007-1 cliente reserva para sí mismo con estado pendiente y bloquea el día', async () => {
    await assertSucceeds(book(ana(), 'ana', 'b1'));
    const day = await getDoc(doc(ana(), 'venueDays/cenote-valladolid_2026-12-12'));
    expect(day.data()).toEqual({ bookingId: 'b1' });
  });

  it('C007-2 no se puede reservar el mismo lugar el mismo día dos veces', async () => {
    await assertSucceeds(book(ana(), 'ana', 'b1'));
    await assertFails(book(beto(), 'beto', 'b2'));
  });

  it('C007-3 no se reserva a nombre de otro, ni confirmada, ni sin bloquear el día', async () => {
    await assertFails(book(beto(), 'ana', 'b1'));
    await assertFails(book(ana(), 'ana', 'b1', { status: 'confirmada' }));
    await assertFails(setDoc(doc(ana(), 'bookings/b1'), booking('ana')));
  });

  it('C007-4 cliente ve solo sus reservas; admin ve todas', async () => {
    await book(ana(), 'ana', 'b1');
    await assertSucceeds(getDoc(doc(ana(), 'bookings/b1')));
    await assertFails(getDoc(doc(beto(), 'bookings/b1')));
    await assertSucceeds(getDoc(doc(admin(), 'bookings/b1')));
  });

  it('C007-5 cliente solo cancela su pendiente; admin confirma; nadie toca el precio', async () => {
    await book(ana(), 'ana', 'b1');
    await assertFails(updateDoc(doc(ana(), 'bookings/b1'), { status: 'confirmada', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(ana(), 'bookings/b1'), { subtotal: 1, updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(admin(), 'bookings/b1'), { status: 'confirmada', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(ana(), 'bookings/b1'), { status: 'cancelada', updatedAt: serverTimestamp() }));
  });

  it('C007-6 al cancelar su pendiente el cliente libera la fecha; otro no puede liberarla', async () => {
    await book(ana(), 'ana', 'b1');
    const cancel = (db: Firestore) => {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings/b1'), { status: 'cancelada', updatedAt: serverTimestamp() });
      batch.delete(doc(db, 'venueDays/cenote-valladolid_2026-12-12'));
      return batch.commit();
    };
    await assertFails(cancel(beto()));
    await assertSucceeds(cancel(ana()));
    await assertSucceeds(book(beto(), 'beto', 'b2'));
  });
});

describe('llamadas', () => {
  it('C008-1 cliente agenda llamada y el horario queda ocupado', async () => {
    await assertSucceeds(schedule(ana(), 'ana', 'c1'));
    await assertFails(schedule(beto(), 'beto', 'c2'));
    await assertSucceeds(schedule(beto(), 'beto', 'c3', { slot: '11:00' }));
  });

  it('C008-3 horario fuera de catálogo o a nombre de otro se rechaza; admin confirma', async () => {
    await assertFails(schedule(ana(), 'ana', 'c1', { slot: '03:00' }));
    await assertFails(schedule(beto(), 'ana', 'c2'));
    await schedule(ana(), 'ana', 'c4');
    await assertFails(getDoc(doc(beto(), 'calls/c4')));
    await assertSucceeds(updateDoc(doc(admin(), 'calls/c4'), { status: 'confirmada', updatedAt: serverTimestamp() }));
  });
});
