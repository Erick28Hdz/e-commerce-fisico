import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import VolverAtras from '@/components/ui/VolverAtras';

interface CaracteristicaGlobal {
  id: string;
  clave: string;
  valores: string[];
  categorias: {
    slug: string;
    nombre: string;
  }[];
}

interface Categoria {
  slug: string;
  nombre: string;
}

export default function CaracteristicasGlobalesPage() {
  const [caracteristicas, setCaracteristicas] = useState<CaracteristicaGlobal[]>([]);
  const [clave, setClave] = useState('');
  const [valores, setValores] = useState<string[]>([]);
  const [valorTemporal, setValorTemporal] = useState('');
  const [modoEditar, setModoEditar] = useState(false);
  const [caracteristicaId, setCaracteristicaId] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string[]>([]);

  const cargar = () => {
    fetch('/api/admin/caracteristicas')
      .then((res) => res.json())
      .then(setCaracteristicas)
      .catch(console.error);

    fetch('/api/admin/categorias')
      .then((res) => res.json())
      .then(setCategorias)
      .catch(console.error);
  };

  useEffect(() => {
    cargar();
  }, []);

  const agregarValor = () => {
    if (!valorTemporal.trim()) return;
    setValores((prev) => [...prev, valorTemporal.trim()]);
    setValorTemporal('');
  };

  const editar = (c: CaracteristicaGlobal) => {
    setClave(c.clave);
    setValores(c.valores);
    setCaracteristicaId(c.id);
    setModoEditar(true);
    setCategoriaSeleccionada(c.categorias.map((cat) => cat.slug));
  };

  const cancelarEdicion = () => {
    setClave('');
    setValores([]);
    setModoEditar(false);
    setCaracteristicaId(null);
    setCategoriaSeleccionada([]);
  };

  const guardar = async () => {
    if (!clave || valores.length === 0) return alert('Completa los campos');
    const payload = {
      clave,
      valores,
      categoriaSlugs: categoriaSeleccionada,
    };

    const res = await fetch(
      modoEditar
        ? `/api/admin/caracteristicas/${caracteristicaId}`
        : '/api/admin/caracteristicas',
      {
        method: modoEditar ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (res.ok) {
      cancelarEdicion();
      cargar();
    } else {
      alert('Error al guardar');
    }
  };

  const eliminar = async (id: string) => {
    if (!confirm('¿Eliminar esta característica global?')) return;
    const res = await fetch(`/api/admin/caracteristicas/${id}`, { method: 'DELETE' });
    if (res.ok) cargar();
    else alert('Error al eliminar');
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto mt-8 space-y-6">
        <div className="flex">
          <VolverAtras />
          <h2 className="text-2xl font-bold">Características Globales</h2>
        </div>

        <div className="border p-4 rounded space-y-4">
          <input
            placeholder="Clave de característica (ej: conectividad)"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            className="w-full border rounded p-2"
          />

          <select
            multiple
            value={categoriaSeleccionada}
            onChange={(e) => {
              const seleccionadas = Array.from(e.target.selectedOptions, opt => opt.value);
              setCategoriaSeleccionada(seleccionadas);
            }}
            className="w-full border rounded p-2 h-32"
          >
            {categorias.map(cat => (
              <option key={cat.slug} value={cat.slug}>
                {cat.nombre}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2 mt-2">
            {categoriaSeleccionada.map((slug) => {
              const cat = categorias.find(c => c.slug === slug);
              return (
                <span key={slug} className="px-3 py-1 bg-blue-100 rounded text-sm">
                  {cat?.nombre ?? slug}
                  <button
                    onClick={() => setCategoriaSeleccionada(prev => prev.filter(s => s !== slug))}
                    className="ml-2 text-red-500 font-bold"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>

          <div className="flex gap-2 items-center">
            <input
              placeholder="Agregar valor"
              value={valorTemporal}
              onChange={(e) => setValorTemporal(e.target.value)}
              className="flex-1 border rounded p-2"
            />
            <Button size="sm" onClick={agregarValor}>Agregar</Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {valores.map((v, i) => (
              <span key={i} className="flex items-center px-3 py-1 bg-gray-200 rounded">
                {v}
                <button
                  onClick={() => setValores(prev => prev.filter((_, idx) => idx !== i))}
                  className="ml-2 text-red-500 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <Button onClick={guardar}>{modoEditar ? 'Guardar Cambios' : 'Crear Característica'}</Button>
            {modoEditar && (
              <Button variant="outline" onClick={cancelarEdicion}>
                Cancelar
              </Button>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Existentes</h3>
          <ul className="space-y-2">
            {caracteristicas.map((c) => (
              <li key={c.id} className="border p-3 rounded flex justify-between items-center">
                <div>
                  <p className="font-medium">{c.clave}</p>
                  <p className="text-sm text-gray-600">{c.valores.join(', ')}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Categoría{c.categorias.length !== 1 ? 's' : ''}:{" "}
                    {c.categorias.length > 0
                      ? c.categorias.map((cat) => cat.nombre).join(', ')
                      : '--'}
                  </p>
                </div>
                <div className="gap-2 flex">
                  <Button variant="outline" onClick={() => editar(c)}>Editar</Button>
                  <Button variant="destructive" onClick={() => eliminar(c.id)}>Eliminar</Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
