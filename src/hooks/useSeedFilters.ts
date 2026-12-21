import { useMemo, useState } from 'react';
import { filterSeeds, type Family, type Seed } from '../seeds';

export type StockFilter = 'all' | 'low' | 'empty';

export function useSeedFilters(seeds: Seed[]) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<Family>();
  const [stock, setStock] = useState<StockFilter>('all');
  const rows = useMemo(() => filterSeeds(seeds, query, family, stock), [seeds, query, family, stock]);
  return { query, setQuery, family, setFamily, stock, setStock, rows };
}
