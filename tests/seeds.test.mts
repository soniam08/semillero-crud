import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adjustPackets, filterSeeds, readSeeds, removeSeed, samples, saveSeed, storageKey } from '../src/seeds.ts';
test('busca sin tildes y combina el filtro de familia y stock', () => {
  assert.deepEqual(filterSeeds(samples, 'calendula', 'Flor', 'empty').map(s => s.id), ['d']);
  assert.deepEqual(filterSeeds(samples, '', undefined, 'low').map(s => s.id), ['c']);
});
test('crea, edita y borra por identificador', () => {
  const created = saveSeed(samples, { name:'  Lavanda ', family:'Flor', packets:2 }, 'new', false);
  assert.equal(created[0].name, 'Lavanda');
  const edited = saveSeed(created, { name:'Lavanda', family:'Flor', packets:0 }, 'new', true);
  assert.equal(edited[0].packets, 0);
  assert.deepEqual(removeSeed(edited, 'new'), samples);
});
test('rechaza duplicados y cantidades inválidas', () => {
  assert.throws(() => saveSeed(samples, { name:'Calendula', family:'Flor', packets:2 }, 'n', false));
  assert.throws(() => saveSeed(samples, { name:'Lino', family:'Flor', packets:-1 }, 'n', false));
});
test('respeta un inventario vacío y rechaza datos corruptos', () => {
  assert.deepEqual(readSeeds({ getItem: key => key === storageKey ? '[]' : null }), []);
  assert.throws(() => readSeeds({ getItem: () => 'no JSON' }));
  assert.deepEqual(readSeeds({ getItem: () => null }), samples);
});
test('ajusta sobres sin números negativos ni desbordar el máximo', () => {
  const a = adjustPackets(samples, 'd', 1);
  assert.equal(a.find(s => s.id === 'd')?.packets, 1);
  assert.deepEqual(adjustPackets(a, 'd', -1), samples);
  assert.equal(adjustPackets(samples, 'd', -1), samples);
  const max = [{ ...samples[0], packets: 999 }];
  assert.equal(adjustPackets(max, max[0].id, 1), max);
  assert.equal(adjustPackets(samples, 'ausente', 1), samples);
});


test('rechaza registros manipulados y claves duplicadas sin alterar el guardado', () => {
  const malformed = [
    [{ ...samples[0], packets: 1000 }],
    [{ ...samples[0], name: '   ' }],
    [{ ...samples[0], id: '' }],
    [{ ...samples[0], notes: 'a'.repeat(221) }],
    [samples[0], { ...samples[1], id: samples[0].id }],
    [samples[0], { ...samples[1], name: samples[0].name.toUpperCase() }],
  ];
  for (const rows of malformed) {
    const stored = JSON.stringify(rows);
    assert.throws(() => readSeeds({ getItem: () => stored }), /no es válido/);
  }
  assert.deepEqual(readSeeds({ getItem: () => JSON.stringify(samples) }), samples);
});
