import { useCallback, useEffect, useRef, useState } from 'react';
import { adjustPackets, readSeeds, removeSeed, saveSeed, storageKey, type Draft, type Seed } from '../seeds';

type InventoryState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; seeds: Seed[] };

export class InventoryError extends Error {}

export function useInventory() {
  const [state, setState] = useState<InventoryState>({ status: 'loading' });
  // Keep the last successful snapshot available for consecutive stock clicks.
  const snapshot = useRef<Seed[] | null>(null);

  useEffect(() => {
    try {
      const seeds = readSeeds(window.localStorage);
      snapshot.current = seeds;
      setState({ status: 'ready', seeds });
    } catch {
      setState({ status: 'error', error: 'No se pudo leer el inventario guardado. No se modificarán tus datos.' });
    }
  }, []);

  const transact = useCallback((update: (current: Seed[]) => Seed[]) => {
    const current = snapshot.current;
    if (!current) throw new InventoryError('El inventario aún no está disponible.');
    const next = update(current);
    if (next === current) return next;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      throw new InventoryError('El navegador no pudo guardar los cambios. El inventario sigue igual.');
    }
    snapshot.current = next;
    setState({ status: 'ready', seeds: next });
    return next;
  }, []);

  const create = useCallback((data: Draft) =>
    transact(seeds => saveSeed(seeds, data, crypto.randomUUID(), false)), [transact]);

  const edit = useCallback((id: string, data: Omit<Draft, 'packets'>) =>
    transact(seeds => {
      const seed = seeds.find(item => item.id === id);
      if (!seed) throw new InventoryError('Esta variedad ya no está en el inventario.');
      return saveSeed(seeds, { ...data, packets: seed.packets }, id, true);
    }), [transact]);

  const remove = useCallback((id: string) =>
    transact(seeds => removeSeed(seeds, id)), [transact]);

  const adjust = useCallback((id: string, delta: -1 | 1) =>
    transact(seeds => adjustPackets(seeds, id, delta)).find(seed => seed.id === id)?.packets, [transact]);

  return { state, create, edit, remove, adjust };
}
