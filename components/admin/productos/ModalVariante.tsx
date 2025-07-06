import { ModalUniversal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useState, useEffect } from 'react';
import type { Variante } from '@/types/variante';

interface VarianteGlobal {
  id: string;
  tipo: string;
  valores: string[];
  categorias?: { slug: string }[];
}

interface ModalVarianteProps {
  abierto: boolean;
  onClose: () => void;
  onGuardar: (variante: Variante) => Promise<void>;
  variante: Partial<Variante>;
  productoId: string;
  categoriaSlug: string;
  modo: 'crear' | 'editar';
  variantesExistentes: Variante[];
}

export default function ModalVariante({
  abierto,
  onClose,
  onGuardar,
  variante,
  productoId,
  categoriaSlug,
  modo,
  variantesExistentes,
}: ModalVarianteProps) {
  const [form, setForm] = useState<Partial<Variante>>(variante);
  const [variantesGlobales, setVariantesGlobales] = useState<VarianteGlobal[]>([]);
  const [valoresDisponibles, setValoresDisponibles] = useState<string[]>([]);

  // 🔁 Reset del formulario al abrir
  useEffect(() => {
    if (!abierto) return;

    if (modo === 'editar' && variante?.id) {
      // Solo hacer fetch si no vienen los datos completos
      if (!variante.nombre || !variante.tipo) {
        fetch(`/api/admin/variantes/${variante.id}`)
          .then(res => res.json())
          .then((data: Variante) => {
            setForm({ ...data, stock: variante.stock }); // stock desde fuera
          })
          .catch(err => {
            console.error("Error cargando variante", err);
            alert("Error cargando datos de la variante");
          });
      } else {
        setForm(variante);
      }
    } else {
      setForm(variante); // modo crear
    }
  }, [abierto, variante, modo]);

  // 📦 Cargar variantes globales según la categoría
  useEffect(() => {
    if (!abierto) return;

    fetch('/api/admin/variantes')
      .then(res => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          console.error("La respuesta no es un array:", data);
          return;
        }

        const filtradas = data.filter(v =>
          v.categorias?.some((cat: { slug: string; }) => cat.slug === categoriaSlug)
        );

        setVariantesGlobales(filtradas);
      })
      .catch(err => console.error('Error cargando variantes globales', err));

  }, [abierto, categoriaSlug]);

  // 🔄 Actualizar valores disponibles al cambiar tipo
  useEffect(() => {
    const seleccionada = variantesGlobales.find(v => v.tipo === form.tipo);
    setValoresDisponibles(seleccionada?.valores || []);
    setForm(prev => ({ ...prev, nombre: '' })); // limpiar nombre si cambia tipo
  }, [form.tipo, variantesGlobales]);

  return (
    <ModalUniversal
      abierto={abierto}
      onClose={onClose}
      titulo={modo === 'editar' ? 'Editar Variante del Producto' : 'Agregar Variante al Producto'}
    >
      <div className="space-y-4">

        {/* Selector de tipo */}
        <select
          value={form.tipo || ''}
          onChange={(e) => setForm({ ...form, tipo: e.target.value })}
          className="w-full border p-2 rounded"
        >
          <option value="">Selecciona tipo de variante</option>
          {variantesGlobales.map((v) => (
            <option key={v.id} value={v.tipo}>{v.tipo}</option>
          ))}
        </select>

        {/* Valor actual y selector de valor nuevo */}
        {valoresDisponibles.length > 0 && (
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-700 whitespace-nowrap">
              Valor actual: <strong>{variante.nombre || 'Sin valor'}</strong>
            </div>

            <select
              value={form.nombre || ''}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="flex-1 border p-2 rounded"
            >
              <option value="">Selecciona nuevo valor</option>
              {valoresDisponibles.map((valor, i) => {
                // ⚠️ Verifica si ya existe una variante con este tipo y valor, excepto si es el valor actual (en edición)
                const yaUsado = variante?.nombre !== valor && (
                  variantesExistentes.some((v: Variante) => v.tipo === form.tipo && v.nombre === valor)
                );

                return (
                  <option key={i} value={valor} disabled={yaUsado}>
                    {yaUsado ? `${valor} (ya usado)` : valor}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        {/* Input de stock */}
        <input
          type="number"
          placeholder="Stock"
          value={form.stock ?? ''}
          onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) })}
          className="w-full border p-2 rounded"
        />

        {/* Botón de acción */}
        <Button
          onClick={() => {
            if (!form.tipo || !form.nombre || form.stock == null) {
              alert("Completa todos los campos");
              return;
            }

            const yaExiste = variantesGlobales.some(v =>
              v.tipo === form.tipo && v.valores.includes(form.nombre || '')
            );

            const esCreacion = modo === 'crear';

            if (esCreacion && yaExiste) {
              alert("Esta variante ya existe. Solo puedes editar su stock.");
              return;
            }

            onGuardar({
              ...form,
              productoId,
            } as Variante);
          }}
        >
          {modo === 'editar' ? 'Guardar Cambios' : 'Agregar Variante'}
        </Button>
      </div>
    </ModalUniversal>
  );
}
