import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let env: RulesTestEnvironment;
const verified = (uid: string) => ({ email: `${uid}@mail.com`, email_verified: true });
const ana = () => env.authenticatedContext('ana', verified('ana')).firestore() as unknown as Firestore;
const beto = () => env.authenticatedContext('beto', verified('beto')).firestore() as unknown as Firestore;
const anaSinVerificar = () =>
  env.authenticatedContext('ana', { email: 'ana@mail.com', email_verified: false }).firestore() as unknown as Firestore;
const admin = () => env.authenticatedContext('admin', verified('admin')).firestore() as unknown as Firestore;
const anon = () => env.unauthenticatedContext().firestore() as unknown as Firestore;

/** Fecha AAAA-MM-DD a n días de hoy (UTC), para que los tests no caduquen. */
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
/** Siguiente fecha (≥ n días) que no cae en domingo. */
const workday = (n: number) => {
  let d = n;
  while (new Date(inDays(d) + 'T12:00:00Z').getUTCDay() === 0) d++;
  return inDays(d);
};
const sunday = () => {
  let d = 2;
  while (new Date(inDays(d) + 'T12:00:00Z').getUTCDay() !== 0) d++;
  return inDays(d);
};

const DATE = inDays(20);
const VENUE = 'cenote-valladolid';

const profile = (uid: string) => ({
  displayName: uid === 'ana' ? 'Ana López' : 'Beto Pérez',
  email: `${uid}@mail.com`,
  phone: '9991234567',
  role: 'client',
});

const cartItem = () => ({
  eventType: 'pedida',
  experienceId: 'pedida',
  tierId: 'romantico',
  venueId: VENUE,
  addonIds: ['fotografo'],
  date: DATE,
  guests: 10,
  createdAt: serverTimestamp(),
});

const booking = (uid: string, over = {}) => ({
  uid,
  customerName: profile(uid).displayName,
  customerEmail: profile(uid).email,
  customerPhone: '9991234567',
  eventType: 'pedida',
  experienceId: 'pedida',
  experienceName: 'Pedida de mano',
  tierId: 'romantico',
  tierName: 'Romántico',
  venueId: VENUE,
  venueName: 'Cenote demo Valladolid',
  addonIds: [],
  addonNames: [],
  date: DATE,
  guests: 10,
  subtotal: 8000, // 6500 paquete + 1500 recargo
  deposit: 2400,
  status: 'pendiente_anticipo',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

async function book(db: Firestore, uid: string, id: string, over: Record<string, unknown> = {}, writeDay = true) {
  const b = booking(uid, over);
  const batch = writeBatch(db);
  batch.set(doc(db, 'bookings', id), b);
  if (writeDay) batch.set(doc(db, 'venueDays', `${b.venueId}_${b.date}`), { bookingId: id });
  return batch.commit();
}

const call = (uid: string, over = {}) => ({
  uid,
  name: profile(uid).displayName,
  phone: '9991234567',
  email: profile(uid).email,
  date: workday(2),
  slot: '10:00',
  topic: 'Pedida en cenote',
  status: 'pendiente',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...over,
});

async function schedule(db: Firestore, uid: string, id: string, over: Record<string, unknown> = {}) {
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
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/admin'), { ...profile('admin'), role: 'admin' });
    await setDoc(doc(db, 'users/ana'), profile('ana'));
    await setDoc(doc(db, 'users/beto'), profile('beto'));
    await setDoc(doc(db, 'experiences/pedida'), {
      name: 'Pedida de mano',
      eventType: 'pedida',
      description: '',
      active: true,
      tiers: [
        { id: 'esencial', name: 'Esencial', price: 3000, includes: [] },
        { id: 'romantico', name: 'Romántico', price: 6500, includes: [] },
        { id: 'premium', name: 'Premium', price: 12000, includes: [] },
      ],
    });
    await setDoc(doc(db, `venues/${VENUE}`), {
      name: 'Cenote demo Valladolid',
      slug: VENUE,
      type: 'cenote',
      zone: 'Valladolid',
      description: '',
      imageUrls: [],
      capacity: 20,
      surcharge: 1500,
      eventTypes: ['pedida'],
      featured: false,
      active: true,
    });
    await setDoc(doc(db, 'venues/inactivo'), {
      name: 'Inactivo', slug: 'inactivo', type: 'cenote', zone: 'Otra', description: '', imageUrls: [],
      capacity: 20, surcharge: 0, eventTypes: ['pedida'], featured: false, active: false,
    });
  });
});

afterAll(async () => {
  await env?.cleanup();
});

describe('carrito', () => {
  it('C010-1 el carrito acepta máximo 10 artículos (IDs slot-0..slot-9)', async () => {
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/cart/slot-0'), cartItem()));
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/cart/slot-9'), cartItem()));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-10'), cartItem()));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/cualquier-id'), cartItem()));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-0'), cartItem()));
  });

  it('C006-5 solo el dueño agrega y lee su carrito; datos inválidos se rechazan', async () => {
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/cart/slot-1'), cartItem()));
    await assertFails(setDoc(doc(beto(), 'users/ana/cart/slot-2'), cartItem()));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-3'), { ...cartItem(), guests: 0 }));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-4'), { ...cartItem(), price: 1 }));
  });

  it('C010-2 extras del carrito: máximo 5, IDs válidos', async () => {
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-5'), { ...cartItem(), addonIds: ['a', 'b', 'c', 'd', 'e', 'f'] }));
    await assertFails(setDoc(doc(ana(), 'users/ana/cart/slot-6'), { ...cartItem(), addonIds: ['x'.repeat(500)] }));
  });
});

describe('reservas', () => {
  it('C007-1 cliente verificado reserva para sí mismo con estado pendiente y bloquea el día', async () => {
    await assertSucceeds(book(ana(), 'ana', 'b1'));
    const day = await getDoc(doc(ana(), `venueDays/${VENUE}_${DATE}`));
    expect(day.data()).toEqual({ bookingId: 'b1' });
  });

  it('C007-2 no se puede reservar el mismo lugar el mismo día dos veces', async () => {
    await assertSucceeds(book(ana(), 'ana', 'b1'));
    await assertFails(book(beto(), 'beto', 'b2'));
  });

  it('C010-3 no se puede crear una reserva sobre un día ya tomado sin escribir el bloqueo', async () => {
    await assertSucceeds(book(ana(), 'ana', 'b1'));
    await assertFails(book(beto(), 'beto', 'b2', {}, false));
  });

  it('C007-3 no se reserva a nombre de otro, ni confirmada, ni sin bloquear el día', async () => {
    await assertFails(book(beto(), 'ana', 'b1'));
    await assertFails(book(ana(), 'ana', 'b1', { status: 'confirmada' }));
    await assertFails(setDoc(doc(ana(), 'bookings/b1'), booking('ana')));
  });

  it('C010-4 el precio no se puede manipular: mínimo paquete + recargo y anticipo del 30 %', async () => {
    await assertFails(book(ana(), 'ana', 'b1', { subtotal: 0, deposit: 0 }));
    await assertFails(book(ana(), 'ana', 'b2', { subtotal: 7999, deposit: 2400 }));
    await assertFails(book(ana(), 'ana', 'b3', { subtotal: 8000, deposit: 100 }));
    await assertFails(book(ana(), 'ana', 'b4', { tierId: 'premium', tierName: 'Premium' })); // premium = 12000 + 1500
    await assertSucceeds(book(ana(), 'ana', 'b5', { subtotal: 9200, deposit: 2760 })); // con un extra de 1200
  });

  it('C010-5 la reserva exige lugar y experiencia activos y compatibles', async () => {
    await assertFails(book(ana(), 'ana', 'b1', { venueId: 'inactivo' }));
    await assertFails(book(ana(), 'ana', 'b2', { venueId: 'no-existe' }));
    await assertFails(book(ana(), 'ana', 'b3', { eventType: 'cumpleanos' }));
  });

  it('C010-6 datos del cliente atados a su perfil y campos acotados', async () => {
    await assertFails(book(ana(), 'ana', 'b1', { customerName: 'Otra persona' }));
    await assertFails(book(ana(), 'ana', 'b2', { customerEmail: 'otra@mail.com' }));
    await assertFails(book(ana(), 'ana', 'b3', { customerPhone: '' }));
    await assertFails(book(ana(), 'ana', 'b4', { venueName: 'x'.repeat(5000) }));
    await assertFails(book(ana(), 'ana', 'b5', { experienceName: { malicioso: true } }));
    const { venueName: _omit, ...sinNombre } = booking('ana');
    const db = ana();
    const batch = writeBatch(db);
    batch.set(doc(db, 'bookings/b6'), sinNombre);
    batch.set(doc(db, `venueDays/${VENUE}_${DATE}`), { bookingId: 'b6' });
    await assertFails(batch.commit());
  });

  it('C010-7 fechas válidas: mínimo 2 días, máximo 1 año, formato real', async () => {
    await assertFails(book(ana(), 'ana', 'b1', { date: inDays(-1) }));
    await assertFails(book(ana(), 'ana', 'b2', { date: inDays(1) }));
    await assertFails(book(ana(), 'ana', 'b3', { date: inDays(400) }));
    await assertFails(book(ana(), 'ana', 'b4', { date: '2027-02-30' }));
  });

  it('C010-8 sin correo verificado no se puede reservar', async () => {
    await assertFails(book(anaSinVerificar(), 'ana', 'b1'));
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
      batch.delete(doc(db, `venueDays/${VENUE}_${DATE}`));
      return batch.commit();
    };
    await assertFails(cancel(beto()));
    await assertSucceeds(cancel(ana()));
    await assertSucceeds(book(beto(), 'beto', 'b2'));
  });

  it('C010-9 la ocupación no se puede listar ni leer sin sesión', async () => {
    await book(ana(), 'ana', 'b1');
    await assertFails(getDocs(collection(anon(), 'venueDays')));
    await assertFails(getDocs(collection(beto(), 'venueDays')));
    await assertFails(getDoc(doc(anon(), `venueDays/${VENUE}_${DATE}`)));
    await assertSucceeds(getDoc(doc(beto(), `venueDays/${VENUE}_${DATE}`)));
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

  it('C010-10 llamadas: sin domingos, sin fechas pasadas ni a más de 60 días, sin duplicar sin bloqueo', async () => {
    await assertFails(schedule(ana(), 'ana', 'c1', { date: sunday() }));
    await assertFails(schedule(ana(), 'ana', 'c2', { date: inDays(-2) }));
    await assertFails(schedule(ana(), 'ana', 'c3', { date: workday(70) }));
    await assertSucceeds(schedule(ana(), 'ana', 'c4'));
    const db = beto();
    const batch = writeBatch(db);
    batch.set(doc(db, 'calls/c5'), call('beto'));
    await assertFails(batch.commit());
  });

  it('C010-11 el cliente no cancela una llamada ya confirmada', async () => {
    await schedule(ana(), 'ana', 'c1');
    await updateDoc(doc(admin(), 'calls/c1'), { status: 'confirmada', updatedAt: serverTimestamp() });
    await assertFails(updateDoc(doc(ana(), 'calls/c1'), { status: 'cancelada', updatedAt: serverTimestamp() }));
  });
});
