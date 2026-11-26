import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
  type Firestore,
  type QueryConstraint,
} from 'firebase/firestore';

import type { Addon, EventType, Experience, Venue, VenueType, Zone } from './types';

export type VenueFilters = { zone?: Zone; type?: VenueType; eventType?: EventType };

/** Solo activos (las reglas exigen el filtro active == true en lecturas públicas). */
export async function listVenues(db: Firestore, f: VenueFilters = {}): Promise<Venue[]> {
  const c: QueryConstraint[] = [where('active', '==', true)];
  if (f.zone) c.push(where('zone', '==', f.zone));
  if (f.type) c.push(where('type', '==', f.type));
  if (f.eventType) c.push(where('eventTypes', 'array-contains', f.eventType));
  const snap = await getDocs(query(collection(db, 'venues'), ...c));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Venue, 'id'>) }))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, 'es'));
}

export async function getVenueBySlug(db: Firestore, slug: string): Promise<Venue | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const snap = await getDocs(
    query(collection(db, 'venues'), where('active', '==', true), where('slug', '==', slug), limit(1)),
  );
  const d = snap.docs[0];
  return d ? { id: d.id, ...(d.data() as Omit<Venue, 'id'>) } : null;
}

export async function listExperiences(db: Firestore, eventType?: EventType): Promise<Experience[]> {
  const c: QueryConstraint[] = [where('active', '==', true)];
  if (eventType) c.push(where('eventType', '==', eventType));
  const snap = await getDocs(query(collection(db, 'experiences'), ...c, orderBy('name')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Experience, 'id'>) }));
}

export async function listAddons(db: Firestore, eventType: EventType): Promise<Addon[]> {
  const snap = await getDocs(
    query(
      collection(db, 'addons'),
      where('active', '==', true),
      where('eventTypes', 'array-contains', eventType),
    ),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Addon, 'id'>) }));
}
