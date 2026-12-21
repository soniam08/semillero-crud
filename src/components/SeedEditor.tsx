import React from 'react';
import { Alert, Form, Input, InputNumber, Modal, Select } from 'antd';
import { families, type Draft, type Seed } from '../seeds';

export type Editor = { kind: 'new' } | { kind: 'edit'; seed: Seed };
type Fields = Omit<Draft, 'packets'> & { packets?: number };
const options = families.map(value => ({ value, label: value }));

type Props = {
  editor: Editor;
  error: string;
  onClose: () => void;
  onSave: (fields: Fields) => void;
};

export function SeedEditor({ editor, error, onClose, onSave }: Props) {
  const [form] = Form.useForm<Fields>();
  const isNew = editor.kind === 'new';
  return (
    <Modal title={isNew ? 'Añadir semilla' : 'Editar semilla'} open
      onCancel={onClose} onOk={() => form.submit()} okText="Guardar">
      {error && <Alert type="error" showIcon message={error} />}
      <Form<Fields> form={form} layout="vertical" preserve={false}
        onFinish={onSave} initialValues={editor.kind === 'edit' ? editor.seed : { packets: 1 }}>
        <Form.Item name="name" label="Variedad"
          rules={[{ required: true, whitespace: true, message: 'Introduce la variedad.' }]}>
          <Input maxLength={70} />
        </Form.Item>
        <Form.Item name="family" label="Familia"
          rules={[{ required: true, message: 'Selecciona la familia.' }]}>
          <Select options={options} />
        </Form.Item>
        {isNew && (
          <Form.Item name="packets" label="Sobres"
            rules={[{ required: true, type: 'integer', min: 0, max: 999, message: 'Introduce un número entero entre 0 y 999.' }]}>
            <InputNumber min={0} max={999} precision={0} style={{ width: '100%' }} />
          </Form.Item>
        )}
        <Form.Item name="notes" label="Notas">
          <Input.TextArea rows={3} maxLength={220} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
