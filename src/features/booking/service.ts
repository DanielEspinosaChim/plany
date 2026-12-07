import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';

import type { Profile } from '@/features/auth/types';

import {
  callSlotId,
  resolvePlan,
  venueDayId,
  type BookingStatus,
  type Catalog,
  type CallSlot,
  type PlanInput,
} from './logic';

export class BookingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingError';
  }
}

// ---------- carrito ----------
export type CartItem = PlanInput & { id: string };

export const CART_MAX = 10;

/** Primer slot libre (slot-0..slot-9) o null si el carrito está lleno. */
export function freeCartSlot(taken: string[]): string | null {
  for (let i = 0; i < CART_MAX; i++) if (!taken.includes(`slot-${i}`)) return `slot-${i}`;
  return null;
}

export async function addToCart(db: Firestore, uid: string, p: PlanInput, catalog: Catalog) {
  resolvePlan(p, catalog); // valida antes de guardar
  const taken = (await getDocs(collection(db, 'users', uid, 'cart'))).docs.map((d) => d.id);
  const slot = freeCartSlot(taken);
  if (!slot) throw new BookingError(`Tu carrito está lleno (máximo ${CART_MAX})`);
  await setDoc(doc(db, 'users', uid, 'cart', slot), { ...p, createdAt: serverTimestamp() });
}

export async function listCart(db: Firestore, uid: string): Promise<CartItem[]> {
  const snap = await getDocs(query(collection(db, 'users', uid, 'cart'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as PlanInput) }));
}

export async function removeFromCart(db: Firestore, uid: string, id: string) {
  await deleteDoc(doc(db, 'users', uid, 'cart', id));
}

// ---------- reservas ----------
export type Booking = {
  id: string;
  uid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventType: PlanInput['eventType'];
  experienceName: string;
  tierName: string;
  venueId: string;
  venueName: string;
  addonNames: string[];
  date: string;
  guests: number;
  subtotal: number;
  deposit: number;
  status: BookingStatus;
};

export async function isVenueDayTaken(db: Firestore, venueId: string, date: string) {
  return (await getDoc(doc(db, 'venueDays', venueDayId(venueId, date)))).exists();
}

/** Crea la reserva y bloquea el día del lugar en un solo batch atómico. */
export async function createBooking(
  db: Firestore,
  uid: string,
  profile: Pick<Profile, 'displayName' | 'email' | 'phone'>,
  item: CartItem,
  catalog: Catalog,
): Promise<string> {
  const r = resolvePlan(item, catalog);
  if (await isVenueDayTaken(db, item.venueId, item.date)) {
    throw new BookingError('Ese lugar ya está reservado en esa fecha. Elige otro día.');
  }
  const ref = doc(collection(db, 'bookings'));
  const batch = writeBatch(db);
  batch.set(ref, {
    uid,
    customerName: profile.displayName,
    customerEmail: profile.email,
    customerPhone: profile.phone,
    eventType: item.eventType,
    experienceId: item.experienceId,
    experienceName: r.experience.name,
    tierId: item.tierId,
    tierName: r.tierName,
    venueId: item.venueId,
    venueName: r.venue.name,
    addonIds: item.addonIds,
    addonNames: r.addons.map((a) => a.name),
    date: item.date,
    guests: item.guests,
    subtotal: r.quote.subtotal,
    deposit: r.quote.deposit,
    status: 'pendiente_anticipo',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'venueDays', venueDayId(item.venueId, item.date)), { bookingId: ref.id });
  batch.delete(doc(db, 'users', uid, 'cart', item.id));
  try {
    await batch.commit();
  } catch {
    throw new BookingError(
      'No pudimos reservar. Verifica tu correo y tu teléfono en el perfil, y que la fecha siga disponible.',
    );
  }
  return ref.id;
}

export async function listMyBookings(db: Firestore, uid: string): Promise<Booking[]> {
  const snap = await getDocs(query(collection(db, 'bookings'), where('uid', '==', uid)));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Escucha en vivo las reservas del cliente (el admin puede cambiar su estado). Devuelve la función para dejar de escuchar. */
export function watchMyBookings(db: Firestore, uid: string, onData: (b: Booking[]) => void, onError: () => void): () => void {
  return onSnapshot(
    query(collection(db, 'bookings'), where('uid', '==', uid)),
    (snap) =>
      onData(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) })).sort((a, b) => a.date.localeCompare(b.date)),
      ),
    () => onError(),
  );
}

export async function listAllBookings(db: Firestore): Promise<Booking[]> {
  const snap = await getDocs(collection(db, 'bookings'));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Cambia el estado; al cancelar libera la fecha del lugar en el mismo batch. */
export async function setBookingStatus(db: Firestore, b: Pick<Booking, 'id' | 'venueId' | 'date'>, status: BookingStatus) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'bookings', b.id), { status, updatedAt: serverTimestamp() });
  if (status === 'cancelada') batch.delete(doc(db, 'venueDays', venueDayId(b.venueId, b.date)));
  await batch.commit();
}

// ---------- llamadas ----------
export type Call = {
  id: string;
  uid: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  slot: CallSlot;
  topic: string;
  status: 'pendiente' | 'confirmada' | 'realizada' | 'cancelada';
};

export async function takenSlots(db: Firestore, date: string, slots: readonly string[]): Promise<Set<string>> {
  const taken = new Set<string>();
  await Promise.all(
    slots.map(async (s) => {
      if ((await getDoc(doc(db, 'callSlots', callSlotId(date, s)))).exists()) taken.add(s);
    }),
  );
  return taken;
}

export async function scheduleCall(db: Firestore, uid: string, c: Omit<Call, 'id' | 'uid' | 'status'>) {
  const ref = doc(collection(db, 'calls'));
  const batch = writeBatch(db);
  batch.set(ref, { ...c, uid, status: 'pendiente', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  batch.set(doc(db, 'callSlots', callSlotId(c.date, c.slot)), { callId: ref.id });
  try {
    await batch.commit();
  } catch {
    throw new BookingError('No pudimos agendar. Verifica tu correo y que el horario siga libre (lunes a sábado).');
  }
  return ref.id;
}

export async function listMyCalls(db: Firestore, uid: string): Promise<Call[]> {
  const snap = await getDocs(query(collection(db, 'calls'), where('uid', '==', uid)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Call, 'id'>) })).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
}

export async function listAllCalls(db: Firestore): Promise<Call[]> {
  const snap = await getDocs(collection(db, 'calls'));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Call, 'id'>) })).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
}

export async function setCallStatus(db: Firestore, c: Pick<Call, 'id' | 'date' | 'slot'>, status: Call['status']) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'calls', c.id), { status, updatedAt: serverTimestamp() });
  if (status === 'cancelada') batch.delete(doc(db, 'callSlots', callSlotId(c.date, c.slot)));
  await batch.commit();
}


// ---------- admin: catálogo ----------
export async function saveDoc(db: Firestore, col: 'venues' | 'experiences' | 'addons', id: string, data: object) {
  await setDoc(doc(db, col, id), { ...data, updatedAt: serverTimestamp() });
}

export async function removeDoc(db: Firestore, col: 'venues' | 'experiences' | 'addons', id: string) {
  await deleteDoc(doc(db, col, id));
}

export async function listAll<T>(db: Firestore, col: 'venues' | 'experiences' | 'addons'): Promise<(T & { id: string })[]> {
  const snap = await getDocs(collection(db, col));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
}
