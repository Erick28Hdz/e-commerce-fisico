import { useEffect, useState } from 'react'
import { Producto } from '@/types/producto'
import { ModalUniversal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

interface ModalProductoProps {
  abierto: boolean
  modoEditar: boolean
  producto: Partial<Producto>
  onClose: () => void
  onChange: (producto: Partial<Producto>) => void
  onGuardar: () => void
  imagenesSeleccionadas: File[]
  setImagenesSeleccionadas: (imagenes: File[]) => void
}

interface Categoria {
  slug: string
  nombre: string
}

export default function ModalProducto({
  abierto,
  modoEditar,
  producto,
  onClose,
  onChange,
  onGuardar,
}: ModalProductoProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([])

  useEffect(() => {
    if (!abierto) return
    fetch('/api/admin/categorias')
      .then(res => res.json())
      .then(data => setCategorias(data))
      .catch(err => console.error('Error cargando categorías', err))
  }, [abierto])

  return (
    <ModalUniversal abierto={abierto} onClose={onClose} titulo={modoEditar ? 'Editar Producto' : 'Nuevo Producto'}>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">

        <input type="text" placeholder="Nombre" value={producto.nombre || ''} onChange={e => onChange({ ...producto, nombre: e.target.value })} className="w-full border p-2 rounded" />

        <input type="text" placeholder="Slug" value={producto.slug || ''} onChange={e => onChange({ ...producto, slug: e.target.value })} className="w-full border p-2 rounded" />

        <input type="text" placeholder="Referencia" value={producto.referencia || ''} onChange={e => onChange({ ...producto, referencia: e.target.value })} className="w-full border p-2 rounded" />

        <textarea placeholder="Descripción" value={producto.descripcion || ''} onChange={e => onChange({ ...producto, descripcion: e.target.value })} className="w-full border p-2 rounded" />

        <input type="number" placeholder="Precio" value={producto.precio || ''} onChange={e => onChange({ ...producto, precio: parseFloat(e.target.value) })} className="w-full border p-2 rounded" />

        {/* ✅ Select de categorías desde la BD */}
        <select
          value={producto.categoriaSlug || ''}
          onChange={e => onChange({ ...producto, categoriaSlug: e.target.value })}
          className="w-full border p-2 rounded"
        >
          <option value="">Selecciona una categoría</option>
          {categorias.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.nombre}
            </option>
          ))}
        </select>

        <input type="text" placeholder="Ubicación del producto" value={producto.ubicacion || ''} onChange={e => onChange({ ...producto, ubicacion: e.target.value })} className="w-full border p-2 rounded" />

        {producto.referencia && (
          <p className="text-xs text-gray-500">
            Ruta imágenes: <code>/productos/{producto.referencia}</code>
          </p>
        )}

        <Button onClick={onGuardar}>
          {modoEditar ? 'Guardar Cambios' : 'Crear Producto'}
        </Button>
      </div>
    </ModalUniversal>
  )
}
