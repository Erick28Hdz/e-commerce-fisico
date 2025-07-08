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

interface CombinacionEditable {
  id?: string;
  combinaciones: { tipo: string; valor: string }[];
  stock: number;
}

interface ModalVarianteProps {
  abierto: boolean;
  onClose: () => void;
  onGuardar: (variante: Variante | CombinacionEditable) => Promise<void>;
  variante: Partial<Variante> & Partial<CombinacionEditable>;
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
  const [modoCombinacion, setModoCombinacion] = useState(false);
  const [form, setForm] = useState<Partial<Variante>>(variante);
  const [variantesGlobales, setVariantesGlobales] = useState<VarianteGlobal[]>([]);
  const [stock, setStock] = useState<number>(form.stock ?? 0);

  const [tipo1, setTipo1] = useState('');
  const [valor1, setValor1] = useState('');
  const [tipo2, setTipo2] = useState('');
  const [valor2, setValor2] = useState('');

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
          v.categorias?.some((cat: { slug: string }) => cat.slug === categoriaSlug)
        );

        setVariantesGlobales(filtradas);
      })
      .catch(err => console.error('Error cargando variantes globales', err));
  }, [abierto, categoriaSlug]);

  useEffect(() => {
    if (!abierto) return;

    console.log("Datos recibidos en el modal:", variante);

    setStock(variante.stock ?? 0);

    if (
      'combinaciones' in variante &&
      Array.isArray(variante.combinaciones)
    ) {
      const combinaciones = variante.combinaciones;

      if (
        'combinaciones' in variante &&
        Array.isArray(variante.combinaciones)
      ) {
        if (variante.combinaciones.length === 2) {
          // 🧩 Modo combinación
          setTipo1(variante.combinaciones[0]?.tipo || '');
          setValor1(variante.combinaciones[0]?.valor || '');
          setTipo2(variante.combinaciones[1]?.tipo || '');
          setValor2(variante.combinaciones[1]?.valor || '');
          setModoCombinacion(true);
        } else if (variante.combinaciones.length === 1) {
          // ✅ Variante simple con estructura unificada
          const tipo = variante.combinaciones[0]?.tipo || '';
          const valor = variante.combinaciones[0]?.valor || '';

          setForm({
            tipo,
            nombre: valor,
          });
          setModoCombinacion(false);
        }
      }
    }
  }, [abierto, variante]);

  const tiposDisponibles = variantesGlobales.map(v => v.tipo);

  const valoresParaTipo = (tipo: string) =>
    variantesGlobales.find(v => v.tipo === tipo)?.valores ?? [];

  const handleGuardar = async () => {
    if (modoCombinacion) {
      if (!tipo1 || !valor1 || !tipo2 || !valor2 || stock == null) {
        alert("Completa los campos de combinación");
        return;
      }

      if (tipo1 === tipo2) {
        alert("Las variantes deben ser de tipos distintos");
        return;
      }

      // 🛑 Validar si ya existe una combinación igual
      const yaExiste = variantesExistentes.some((v) =>
        'combinaciones' in v &&
        Array.isArray(v.combinaciones) &&
        v.combinaciones.length === 2 &&
        (
          (v.combinaciones[0].tipo === tipo1 && v.combinaciones[0].valor === valor1 &&
            v.combinaciones[1].tipo === tipo2 && v.combinaciones[1].valor === valor2)
          ||
          (v.combinaciones[0].tipo === tipo2 && v.combinaciones[0].valor === valor2 &&
            v.combinaciones[1].tipo === tipo1 && v.combinaciones[1].valor === valor1)
        ) &&
        v.id !== variante.id // Evitar que detecte como duplicado al editarse a sí mismo
      );

      if (yaExiste) {
        alert("Ya existe una combinación con esos valores");
        return;
      }

      await onGuardar({
        id: variante.id,
        combinaciones: [
          { tipo: tipo1, valor: valor1 },
          { tipo: tipo2, valor: valor2 }
        ],
        stock,
      });

      onClose();
      return;
    }

    // 🟢 Modo simple
    if (!form.tipo || !form.nombre || stock == null) {
      alert("Completa todos los campos");
      return;
    }

    await onGuardar({
      id: variante.id,
      combinaciones: [
        { tipo: form.tipo || '', valor: form.nombre || '' }
      ],
      stock,
    });

    onClose();
  };

  return (
    <ModalUniversal
      abierto={abierto}
      onClose={onClose}
      titulo={modo === 'editar' ? 'Editar Variante del Producto' : 'Agregar Variante al Producto'}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">¿Es una combinación?</label>
          <input
            type="checkbox"
            checked={modoCombinacion}
            onChange={(e) => {
              const checked = e.target.checked;

              // ✅ Si estás en modo edición y estás cambiando de combinación a simple
              if (
                modo === 'editar' &&
                'combinaciones' in variante &&
                variante.combinaciones?.length === 2 &&
                !checked
              ) {
                const confirmar = confirm('¿Seguro que quieres cambiar a variante simple? Esto puede causar pérdida de datos.');
                if (!confirmar) return;
              }

              // ✅ Al cambiar de modo, limpia campos antiguos
              setModoCombinacion(checked);

              if (checked) {
                // Limpiar campos simples cuando pasas a combinación
                setForm({});
                setTipo1('');
                setValor1('');
                setTipo2('');
                setValor2('');
              } else {
                // Limpiar campos de combinación al pasar a simple
                setTipo1('');
                setValor1('');
                setTipo2('');
                setValor2('');

                // Volver a setear tipo y nombre si están en la variante
                setForm({
                  tipo: variante.tipo ?? '',
                  nombre: variante.nombre ?? '',
                });
              }
            }}
          />
        </div>

        {modoCombinacion ? (
          <>
            <div className="flex gap-2">
              <select value={tipo1} onChange={(e) => setTipo1(e.target.value)} className="w-1/2 border p-2 rounded">
                <option value="">Tipo 1</option>
                {tiposDisponibles.map((tipo, i) => (
                  <option key={i} value={tipo}>{tipo}</option>
                ))}
              </select>

              <select value={valor1} onChange={(e) => setValor1(e.target.value)} className="w-1/2 border p-2 rounded">
                <option value="">Valor 1</option>
                {valoresParaTipo(tipo1).map((val, i) => (
                  <option key={i} value={val}>{val}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <select value={tipo2} onChange={(e) => setTipo2(e.target.value)} className="w-1/2 border p-2 rounded">
                <option value="">Tipo 2</option>
                {tiposDisponibles.map((tipo, i) => (
                  <option key={i} value={tipo}>{tipo}</option>
                ))}
              </select>

              <select value={valor2} onChange={(e) => setValor2(e.target.value)} className="w-1/2 border p-2 rounded">
                <option value="">Valor 2</option>
                {valoresParaTipo(tipo2).map((val, i) => (
                  <option key={i} value={val}>{val}</option>
                ))}
              </select>
            </div>

            <input
              type="number"
              placeholder="Stock para esta combinación"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value))}
              className="w-full border p-2 rounded"
            />
          </>
        ) : (
          <>
            <select
              value={form.tipo || ''}
              onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Selecciona tipo de variante</option>
              {tiposDisponibles.map((tipo, i) => (
                <option key={i} value={tipo}>{tipo}</option>
              ))}
            </select>

            <select
              value={form.nombre || ''}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option value="">Selecciona valor</option>
              {valoresParaTipo(form.tipo || '').map((valor, i) => (
                <option key={i} value={valor}>{valor}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Stock"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value))}
              className="w-full border p-2 rounded"
            />
          </>
        )}

        <Button onClick={handleGuardar}>
          {modo === 'editar' ? 'Guardar Cambios' : 'Agregar Variante'}
        </Button>
      </div>
    </ModalUniversal>
  );
}
