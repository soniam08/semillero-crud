import React, { useState } from 'react';
import { Alert, Button, ConfigProvider, Input, Modal, Select, message } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import esES from 'antd/locale/es_ES';
import { SeedEditor, type Editor } from '../components/SeedEditor';
import { SeedInventory } from '../components/SeedInventory';
import { useInventory } from '../hooks/useInventory';
import { useSeedFilters, type StockFilter } from '../hooks/useSeedFilters';
import { families, type Draft, type Family, type Seed } from '../seeds';
import seedPackets from '../seed-packets.svg';
import './semillero.css';

const theme = {
  token: {
    colorPrimary: '#536747',
    colorText: '#2b3026',
    colorBgContainer: '#fffdfa',
    borderRadius: 8,
    fontFamily: 'system-ui, sans-serif',
  },
};
const noSeeds: Seed[] = [];
const familyOptions = families.map(value => ({ value, label: value }));
const stockOptions = [
  { value: 'all', label: 'Todas las existencias' },
  { value: 'low', label: 'Solo un sobre' },
  { value: 'empty', label: 'Agotadas' },
];
type Dialog = { kind: 'editor'; editor: Editor } | { kind: 'delete'; seed: Seed };

function InventoryPage() {
  const inventory = useInventory();
  const ready = inventory.state.status === 'ready';
  const seeds = inventory.state.status === 'ready' ? inventory.state.seeds : noSeeds;
  const filters = useSeedFilters(seeds);
  const [dialog, setDialog] = useState<Dialog>();
  const [dialogError, setDialogError] = useState('');
  const [stockError, setStockError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [notice, noticeContext] = message.useMessage();
  const loadError = inventory.state.status === 'error' ? inventory.state.error : '';
  const count = filters.rows.length;
  const total = seeds.reduce((sum, seed) => sum + seed.packets, 0);

  function open(next: Dialog) {
    setDialogError('');
    setDialog(next);
  }
  function close() {
    setDialog(undefined);
    setDialogError('');
  }
  function save(fields: Omit<Draft, 'packets'> & { packets?: number }) {
    if (dialog?.kind !== 'editor') return;
    try {
      if (dialog.editor.kind === 'new') {
        if (fields.packets === undefined) throw new Error('Introduce la cantidad inicial de sobres.');
        inventory.create({ ...fields, packets: fields.packets });
        notice.success('Variedad añadida');
      } else {
        inventory.edit(dialog.editor.seed.id, fields);
        notice.success('Cambios guardados');
      }
      close();
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'No se pudo guardar la variedad.');
    }
  }
  function confirmDelete() {
    if (dialog?.kind !== 'delete') return;
    try {
      inventory.remove(dialog.seed.id);
      close();
      notice.success('Variedad eliminada');
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'No se pudo eliminar la variedad.');
    }
  }
  function adjust(seed: Seed, change: -1 | 1) {
    try {
      const packets = inventory.adjust(seed.id, change);
      setStockError('');
      if (packets !== undefined) setAnnouncement(`${seed.name}: ${packets} ${packets === 1 ? 'sobre' : 'sobres'}`);
    } catch {
      setStockError('No se pudo guardar el cambio. La cantidad sigue igual.');
    }
  }

  return (
    <main className="seed-shell">
      {noticeContext}
      <header className="seed-hero">
        <div className="hero-copy">
          <p className="kicker">Cuaderno de primavera</p>
          <h1>Semillero</h1>
          <p>Un inventario para saber qué semillas tienes antes de preparar el huerto.</p>
        </div>
        <img className="seed-packets" src={seedPackets} alt="" width={370} height={230} />
      </header>

      <section className="inventory" aria-labelledby="inventory-title">
        <div className="seed-heading">
          <div>
            <h2 id="inventory-title">Inventario de semillas</h2>
            <p aria-live="polite">
              {count} {count === 1 ? 'variedad visible' : 'variedades visibles'} · {total} sobres en total
            </p>
          </div>
          <Button type="primary" size="large" icon={<PlusOutlined />} disabled={!ready}
            onClick={() => open({ kind: 'editor', editor: { kind: 'new' } })}>
            Añadir semilla
          </Button>
        </div>
        <p role="status" className="seed-sr-only">{announcement}</p>
        {(loadError || stockError) && <Alert type="error" showIcon message={loadError || stockError} />}
        <div className="seed-filters">
          <Input size="large" prefix={<SearchOutlined />} aria-label="Buscar variedad"
            placeholder="Buscar por variedad o nota" value={filters.query}
            onChange={event => filters.setQuery(event.target.value)} allowClear />
          <Select<Family> size="large" aria-label="Filtrar por familia" placeholder="Todas las familias"
            allowClear value={filters.family} onChange={filters.setFamily} options={familyOptions} />
          <Select<StockFilter> size="large" aria-label="Filtrar por existencias"
            value={filters.stock} onChange={filters.setStock} options={stockOptions} />
        </div>
        <SeedInventory rows={filters.rows} ready={ready}
          emptyText={seeds.length ? 'No hay variedades con esos filtros.' : 'Todavía no hay semillas.'}
          onEdit={seed => open({ kind: 'editor', editor: { kind: 'edit', seed } })}
          onRemove={seed => open({ kind: 'delete', seed })} onAdjust={adjust} />
      </section>

      <footer>Demo con datos de ejemplo. Los cambios se guardan en este navegador.</footer>

      {dialog?.kind === 'editor' && (
        <SeedEditor editor={dialog.editor} error={dialogError} onClose={close} onSave={save} />
      )}
      {dialog?.kind === 'delete' && (
        <Modal title={`Eliminar ${dialog.seed.name}`} open onCancel={close} onOk={confirmDelete}
          okText="Eliminar" okButtonProps={{ danger: true }}>
          <p>La variedad se quitará del inventario de este navegador.</p>
          {dialogError && <Alert type="error" showIcon message={dialogError} />}
        </Modal>
      )}
    </main>
  );
}

export default function Semillero() {
  return (
    <ConfigProvider locale={esES} theme={theme}>
      <InventoryPage />
    </ConfigProvider>
  );
}
