import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';
import VolverAtras from '@/components/ui/VolverAtras';

interface Categoria {
  slug: string;
  nombre: string;
  descripcion?: string;
}

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [modoEditar, setModoEditar] = useState(false);
  const [categoriaId, setCategoriaId] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [slug, setSlug] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const cargar = () => {
    fetch('/api/admin/categorias')
      .then((res) => res.json())
      .then(setCategorias)
      .catch(console.error);
  };

  useEffect(() => {
    cargar();
  }, []);

  const eliminar = async (slug: string) => {
    if (!confirm('¿Eliminar esta categoría?')) return;
    const res = await fetch(`/api/admin/categorias/${slug}`, { method: 'DELETE' });
    if (res.ok) cargar();
    else alert('Error al eliminar');
  };

  const editar = (cat: Categoria) => {
    setNombre(cat.nombre);
    setSlug(cat.slug);
    setDescripcion(cat.descripcion || '');
    setCategoriaId(cat.slug);
    setModoEditar(true);
  };

  const cancelarEdicion = () => {
    setNuevaCategoria('');
    setCategoriaId(null);
    setModoEditar(false);
  };

  const guardarCategoria = async () => {
    if (!nombre.trim() || !slug.trim()) {
      return alert('Debes completar nombre y slug');
    }

    const res = await fetch(
      modoEditar
        ? `/api/admin/categorias/${categoriaId}` // categoriaId es el slug
        : '/api/admin/categorias',
      {
        method: modoEditar ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, slug, descripcion }),
      }
    );

    if (res.ok) {
      cancelarEdicion();
      cargar();
    } else {
      alert('Error al guardar');
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto mt-8 space-y-6">
        <div className="flex">
          <VolverAtras />
          <h2 className="text-2xl font-bold">Categorías</h2>
        </div>

        <div className="border p-4 rounded space-y-2">
          <input
            placeholder="Slug (ej: ropa, electronica)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full border rounded p-2"
          />

          <input
            placeholder="Nombre de la categoría"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full border rounded p-2"
          />

          <textarea
            placeholder="Descripción"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full border rounded p-2"
          />

          <div className="flex gap-2">
            <Button onClick={guardarCategoria}>
              {modoEditar ? 'Guardar Cambios' : 'Crear Categoría'}
            </Button>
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
            {categorias.map((cat) => (
              <li key={cat.slug} className="border p-3 rounded">
                <p className="font-bold">{cat.nombre} <span className="text-gray-500">({cat.slug})</span></p>
                {cat.descripcion && (
                  <p className="text-sm text-gray-600">{cat.descripcion}</p>
                )}
                <div className="flex gap-2 mt-2">
                  <Button variant="outline" onClick={() => editar(cat)}>Editar</Button>
                  <Button variant="destructive" onClick={() => eliminar(cat.slug)}>Eliminar</Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
