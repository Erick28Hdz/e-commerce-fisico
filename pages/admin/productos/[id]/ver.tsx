import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import VolverAtras from '@/components/ui/VolverAtras';
import { Button } from '@/components/ui/Button';
import UploadImagenesProducto from '@/components/ui/UploadImages';
import InformacionProducto from '@/components/admin/productos/ver/InformacionProducto';
import ImagenesProducto from '@/components/admin/productos/ver/ImagenesProducto';
import ImagenesSecundarias from '@/components/admin/productos/ver/ImagenesSecundarias';
import AccionesProducto from '@/components/admin/productos/ver/AccionesProducto';
import ModalProducto from '@/components/admin/productos/ModalProducto';
import ModalVariante from '@/components/admin/productos/ModalVariante';
import { Producto } from '@/types/producto';

export default function VerProductoPage() {
  const router = useRouter();
  const { id } = router.query;

  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [modalVarianteAbierto, setModalVarianteAbierto] = useState(false);
  const [varianteEditando, setVarianteEditando] = useState<any>(null);
  const [inventario, setInventario] = useState<{ variante1: string | null, variante2: string | null, cantidad: number }[]>([]);
  const [imagenesSeleccionadas, setImagenesSeleccionadas] = useState<File[]>([]);

  const fetchProducto = async () => {
    if (!id) return;
    const res = await fetch(`/api/admin/productos/${id}`);
    const data = await res.json();
    setProducto(data);
    setLoading(false);
  };


  const fetchInventario = async () => {
    if (!id) return;
    const res = await fetch(`/api/admin/productos/${id}/stock`);
    const data = await res.json();
    setInventario(data);
  };

  useEffect(() => {
    if (id) {
      fetchProducto();
      fetchInventario();
    }
  }, [id]);

  const establecerComoPrincipal = async (url: string) => {
    if (!producto) return;
    const res = await fetch(`/api/admin/productos/${producto.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...producto, imagen: url }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducto(data);
      alert('Imagen principal actualizada');
    } else {
      alert('Error al actualizar la imagen principal');
    }
  };

  if (loading || !producto) {
    return <AdminLayout><p>Cargando producto...</p></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className='flex justify-between items-center'>
          <div className='flex items-center gap-4'>
            <VolverAtras />
            <h3 className="text-3xl font-bold">{producto.nombre}</h3>
          </div>
          <AccionesProducto
            onEditar={() => setModalEditarAbierto(true)}
            onAgregarVariante={() => setModalVarianteAbierto(true)}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <InformacionProducto producto={producto} />
          <ImagenesProducto imagen={producto.imagen} />

        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-lg">Variantes del producto</h4>
          {!producto.variante || producto.variante.length === 0 ? (
            <p className="text-sm text-gray-500">No hay variantes registradas</p>
          ) : (
            <ul className="space-y-1">
              {producto.variante.map((v) => {
                const stock = inventario.find(i => i.variante1 === v.tipo && i.variante2 === v.nombre)?.cantidad ?? 0;
                const colorHex = v.tipo === 'color'
                  ? v.nombre?.match(/#(?:[0-9a-fA-F]{3}){1,2}/)?.[0] || ''
                  : '';

                return (
                  <li
                    key={v.id}
                    className="border rounded px-3 py-2 text-sm text-gray-800 flex items-center gap-4 justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-semibold capitalize">{v.tipo}</span>:&nbsp;

                      {v.tipo === 'color' && colorHex ? (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full border"
                            style={{ backgroundColor: colorHex }}
                            title={v.nombre}
                          />
                          <span>{v.nombre}</span>
                        </div>
                      ) : (
                        <span>{v.nombre}</span>
                      )}

                      <span className="text-gray-600">Stock: {stock}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        className="text-blue-500 hover:underline text-sm"
                        onClick={() => {
                          const stock = inventario.find(i =>
                            i.variante1 === v.tipo && i.variante2 === v.nombre
                          )?.cantidad ?? 0;

                          setVarianteEditando({ ...v, stock }); // ✅ le añades el stock aquí
                          setModalVarianteAbierto(true);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="text-red-500 hover:underline text-sm"
                        onClick={async () => {
                          if (!confirm('¿Eliminar esta variante?')) return;

                          const res = await fetch(`/api/admin/variantes/${v.id}`, {
                            method: 'DELETE',
                          });

                          if (res.ok) {
                            alert('Variante eliminada');
                            await fetchProducto();
                          } else {
                            alert('Error al eliminar variante');
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <ImagenesSecundarias
          producto={producto}
          fetchProducto={fetchProducto}
          establecerComoPrincipal={establecerComoPrincipal}
        />

        <UploadImagenesProducto
          id={producto.id}
          onUploadSuccess={fetchProducto}
        />

        <ModalProducto
          abierto={modalEditarAbierto}
          onClose={() => setModalEditarAbierto(false)}
          modoEditar
          producto={producto}
          onChange={(nuevoParcial) => {
            setProducto((prev) => ({
              ...prev!,
              ...nuevoParcial,
            }));
          }}
          onGuardar={async () => {
            if (!producto || !producto.id) {
              alert("Producto inválido, no se puede guardar.");
              return;
            }

            console.log('Enviando producto al servidor:', producto);

            const res = await fetch(`/api/admin/productos/${producto.id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(producto),
            });

            if (res.ok) {
              alert("Producto actualizado correctamente");
              await fetchProducto();
              setModalEditarAbierto(false);
            } else {
              alert("Error al actualizar el producto");
            }
          }}
          imagenesSeleccionadas={imagenesSeleccionadas}
          setImagenesSeleccionadas={setImagenesSeleccionadas}
        />

        <ModalVariante
          abierto={modalVarianteAbierto}
          onClose={() => {
            setModalVarianteAbierto(false);
            setVarianteEditando(null);
          }}
          variante={varianteEditando || {}}
          productoId={producto.id}
          categoriaSlug={producto.Categoria?.slug || ''}
          modo={varianteEditando ? 'editar' : 'crear'}
          variantesExistentes={producto.variante || []} // ✅ así se asegura el tipo
          onGuardar={async (variante) => {
            const url = varianteEditando
              ? `/api/admin/variantes/${variante.id}`
              : `/api/admin/variantes`;

            const res = await fetch(url, {
              method: varianteEditando ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...variante, productoId: producto.id }),
            });

            if (res.ok) {
              await fetchProducto();
              await fetchInventario();
              setModalVarianteAbierto(false);
              setVarianteEditando(null);
            } else {
              alert('Error al guardar la variante');
            }
          }}
        />
      </div>
    </AdminLayout>
  );
}
