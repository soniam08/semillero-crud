import React from 'react';
import { Button, Empty, Table, Tag, type TableColumnsType } from 'antd';
import type { Seed, Family } from '../seeds';
import { StockStepper } from './StockStepper';

const colors: Record<Family, string> = { Hortaliza: 'green', Flor: 'magenta', Aromática: 'purple' };

type Props = {
  rows: Seed[];
  emptyText: string;
  ready: boolean;
  onEdit: (seed: Seed) => void;
  onRemove: (seed: Seed) => void;
  onAdjust: (seed: Seed, change: -1 | 1) => void;
};

export function SeedInventory({ rows, emptyText, ready, onEdit, onRemove, onAdjust }: Props) {
  const familyTag = (family: Family) => <Tag color={colors[family]}>{family}</Tag>;
  const stock = (seed: Seed) => <StockStepper seed={seed} ready={ready} onAdjust={onAdjust} />;
  const actions = (seed: Seed) => (
    <div className="row-actions">
      <Button type="text" className="seed-icon-action" title="Editar"
        aria-label={`Editar ${seed.name}`} onClick={() => onEdit(seed)}
        icon={<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="m15.5 5.5 3 3M5 19l4.3-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L5 19Z"/></svg>} />
      <Button type="text" className="seed-icon-action" title="Eliminar"
        aria-label={`Eliminar ${seed.name}`} onClick={() => onRemove(seed)}
        icon={<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M4.5 7h15m-10.5 0V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10 10.5v5.5m4-5.5v5.5"/></svg>} />
    </div>
  );
  const columns: TableColumnsType<Seed> = [
    {
      title: 'Variedad',
      dataIndex: 'name',
      render: (name: string, seed) => (
        <div>
          <strong>{name}</strong>
          {seed.notes && <small className="seed-note">{seed.notes}</small>}
        </div>
      ),
    },
    { title: 'Familia', dataIndex: 'family', render: familyTag },
    { title: 'Sobres', key: 'stock', align: 'center', width: 156, render: (_, seed) => stock(seed) },
    { title: 'Acciones', key: 'actions', className: 'seed-actions-cell', width: 112, align: 'center', fixed: 'right', render: (_, seed) => actions(seed) },
  ];
  const empty = <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />;

  return (
    <>
      <Table<Seed> className="seed-table" columns={columns} dataSource={rows}
        rowKey="id" pagination={false} scroll={{ x: 640 }} locale={{ emptyText: empty }} />
      <ul className="seed-cards">
        {rows.map(seed => (
          <li key={seed.id}>
            <strong>{seed.name}</strong>
            {familyTag(seed.family)}
            {stock(seed)}
            {seed.notes && <small>{seed.notes}</small>}
            {actions(seed)}
          </li>
        ))}
      </ul>
      {!rows.length && <div className="seed-mobile-empty">{empty}</div>}
    </>
  );
}
