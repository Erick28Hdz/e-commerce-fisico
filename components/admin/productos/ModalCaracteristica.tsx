// src/components/productos/ModalCaracteristica.tsx
import { useState, useEffect } from 'react';
import { ModalUniversal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface Caracteristica {
  id?: string;
  nombre: string;
  valor: string;
  productoId: string;
}

interface ModalCaracteristicaProps {
  abierto: boolean;
  onClose: () => void;
  onGuardar: (caracteristica: Caracteristica) => Promise<void>;
  modo: 'crear' | 'editar';
  caracteristica: Partial<Caracteristica>;
  productoId: string;
}

export default function ModalCaracteristica({
  abierto,
  onClose,
  onGuardar,
  modo,
  caracteristica,
  productoId
}: ModalCaracteristicaProps) {
  const [form, setForm] = useState<Partial<Caracteristica>>(caracteristica);

  useEffect(() => {
    if (abierto) {
      setForm(caracteristica);
    }
  }, [abierto, caracteristica]);

  const handleGuardar = async () => {
    if (!form.nombre || !form.valor) {
      alert('Completa todos los campos');
      return;
    }

    await onGuardar({
      ...form,
      productoId
    } as Caracteristica);

    onClose();
  };

  return (
    <ModalUniversal
      abierto={abierto}
      onClose={onClose}
      titulo={modo === 'editar' ? 'Editar Característica' : 'Agregar Característica'}
    >
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Nombre de la característica (ej: Material)"
          value={form.nombre || ''}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="w-full border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Valor de la característica (ej: Algodón)"
          value={form.valor || ''}
          onChange={(e) => setForm({ ...form, valor: e.target.value })}
          className="w-full border p-2 rounded"
        />

        <Button onClick={handleGuardar}>
          {modo === 'editar' ? 'Guardar Cambios' : 'Agregar Característica'}
        </Button>
      </div>
    </ModalUniversal>
  );
}
