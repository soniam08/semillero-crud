import React from 'react';
import { Button } from 'antd';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import type { Seed } from '../seeds';

type Props = {
  seed: Seed;
  ready: boolean;
  onAdjust: (seed: Seed, change: -1 | 1) => void;
};

export function StockStepper({ seed, ready, onAdjust }: Props) {
  const { name, packets } = seed;
  return (
    <div className="seed-stepper" role="group" aria-label={`Sobres de ${name}`}>
      <Button className="seed-step" icon={<MinusOutlined />}
        aria-label={`Restar un sobre a ${name}`} disabled={!ready || packets === 0}
        onClick={() => onAdjust(seed, -1)} />
      <span className={packets === 0 ? 'empty-stock' : undefined}>
        {packets === 0 ? 'Agotado' : packets}
      </span>
      <Button className="seed-step" icon={<PlusOutlined />}
        aria-label={`Sumar un sobre a ${name}`} disabled={!ready || packets === 999}
        onClick={() => onAdjust(seed, 1)} />
    </div>
  );
}
