export const families = ['Hortaliza', 'Aromática', 'Flor'] as const;
export type Family = typeof families[number];
export type Draft = { name: string; family: Family; packets: number; notes?: string };
export type Seed = Draft & { id: string };
export const storageKey = 'semillero.inventory.v1';
export const samples: Seed[] = [
  { id: 'a', name: 'Albahaca genovesa', family: 'Aromática', packets: 3, notes: 'Reservar un sobre para el huerto compartido.' },
  { id: 'b', name: 'Guisante de olor', family: 'Flor', packets: 2 },
  { id: 'c', name: 'Tomate cherry', family: 'Hortaliza', packets: 1 },
  { id: 'd', name: 'Caléndula', family: 'Flor', packets: 0 },
  { id: 'e', name: 'Perejil rizado', family: 'Aromática', packets: 4 },
  { id: 'f', name: 'Rabanito', family: 'Hortaliza', packets: 2 },
];
const normal = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
export function filterSeeds(rows: Seed[], q: string, family?: Family, stock: 'all' | 'low' | 'empty' = 'all') {
  return rows.filter(s => (!family || s.family === family) && normal(s.name + ' ' + (s.notes ?? '')).includes(normal(q))
    && (stock === 'all' || (stock === 'empty' ? s.packets === 0 : s.packets === 1)));
}
export function saveSeed(rows: Seed[], draft: Draft, id: string, isEdit: boolean): Seed[] {
  const name = draft.name.trim();
  if (!name || !families.includes(draft.family) || !Number.isInteger(draft.packets) || draft.packets < 0 || draft.packets > 999) throw Error('Revisa el nombre, la familia y la cantidad.');
  if (rows.some(s => s.id !== id && normal(s.name) === normal(name))) throw Error('Ya existe una variedad con ese nombre.');
  const next = { ...draft, id, name, notes: draft.notes?.trim() || undefined };
  return isEdit ? rows.map(s => s.id === id ? next : s) : [next, ...rows];
}
export const removeSeed = (rows: Seed[], id: string) => rows.filter(s => s.id !== id);
export function readSeeds(storage: Pick<Storage, 'getItem'>): Seed[] {
  const text = storage.getItem(storageKey);
  if (text === null) return samples;
  const rows: unknown = JSON.parse(text);
  if (!Array.isArray(rows)) throw Error('El inventario guardado no es válido.');
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw Error('El inventario guardado no es válido.');
    const { id, name, family, packets, notes } = row;
    if (typeof id !== 'string' || !id.trim() || ids.has(id)
      || typeof name !== 'string' || !name.trim() || name.length > 70 || names.has(normal(name))
      || !families.includes(family) || !Number.isInteger(packets) || packets < 0 || packets > 999
      || (notes != null && (typeof notes !== 'string' || notes.length > 220))) throw Error('El inventario guardado no es válido.');
    ids.add(id);
    names.add(normal(name));
  }
  return rows;
}

export function adjustPackets(rows: Seed[], id: string, delta: -1 | 1): Seed[] {
  const match = rows.find(seed => seed.id === id);
  if (!match) return rows;
  const packets = Math.max(0, Math.min(999, match.packets + delta));
  return packets === match.packets ? rows : rows.map(seed => seed.id === id ? { ...seed, packets } : seed);
}
