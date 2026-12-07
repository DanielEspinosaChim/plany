import { listAddons, listExperiences, listVenues } from '@/features/catalog/repo';
import { EVENT_TYPES, type Addon } from '@/features/catalog/types';
import { useAsync, type AsyncState } from '@/features/catalog/useAsync';
import { initFirebase } from '@/lib/firebase';

import type { Catalog } from './logic';

/** Catálogo público activo completo (para armar planes y revalidar el carrito). */
export function useCatalog(reloadKey = 0): AsyncState<Catalog> {
  return useAsync<Catalog>(async () => {
    const { db } = initFirebase();
    const [experiences, venues, addonsByType] = await Promise.all([
      listExperiences(db),
      listVenues(db),
      Promise.all(EVENT_TYPES.map((t) => listAddons(db, t))),
    ]);
    const addons = new Map<string, Addon>();
    addonsByType.flat().forEach((a) => addons.set(a.id, a));
    return { experiences, venues, addons: [...addons.values()] };
  }, [reloadKey]);
}
