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
import ModalCaracteristica from '@/components/admin/productos/ModalCaracteristica';
import { Producto } from '@/types/producto';

export default function VerProductoPage() {
  const router = useRouter();
  const { id } = router.query;

  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [modalVarianteAbierto, setModalVarianteAbierto] = useState(false);
  const [varianteEditando, setVarianteEditando] = useState<any>(null);
  const [modalCaracteristicaAbierto, setModalCaracteristicaAbierto] = useState(false);
  const [caracteristicaEditando, setCaracteristicaEditando] = useState<any>(null);
  const [inventario, setInventario] = useState<{
    id: string;
    variante1: string | null;
    variante2: string | null;
    cantidad: number;
    combinaciones: { tipo: string; valor: string }[];
  }[]>([]);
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
      await fetchProducto(); // ✅ vuelve a traer el producto completo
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
          <h4 className="font-semibold text-lg">Combinaciones del producto</h4>

          {inventario.length === 0 ? (
            <p className="text-sm text-gray-500">No hay combinaciones registradas</p>
          ) : (
            <ul className="space-y-1">
              {inventario.map((item, index) => (
                <li
                  key={index}
                  className="border rounded px-3 py-2 text-sm text-gray-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4 flex-wrap">
                    {Array.isArray(item.combinaciones) && item.combinaciones.length > 0 ? (
                      item.combinaciones.map((combo, i) => {
                        const isColor = combo.tipo.toLowerCase() === 'color';
                        const colorHex = combo.valor.match(/#(?:[0-9a-fA-F]{3}){1,2}/)?.[0] || '';
                        const colorName = isColor ? combo.valor.replace(colorHex, '').trim() : '';

                        return (
                          <div key={i} className="flex items-center gap-2">
                            <span className="font-semibold capitalize">{combo.tipo}:</span>
                            {isColor && colorHex ? (
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-5 h-5 rounded-full border"
                                  style={{ backgroundColor: colorHex }}
                                  title={colorName}
                                />
                                <span>{colorName || colorHex}</span>
                              </div>
                            ) : (
                              <span>{combo.valor}</span>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-gray-400 italic">Sin combinaciones</span>
                    )}
                    <span className="text-gray-600">Stock: {item.cantidad}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="text-blue-500 hover:underline text-sm"
                      onClick={() => {
                        const esCombinacion = Array.isArray(item.combinaciones) && item.combinaciones.length === 2;

                        if (esCombinacion) {
                          // 🧩 Combinación
                          setVarianteEditando({
                            id: item.id,
                            combinaciones: item.combinaciones,
                            stock: item.cantidad,
                          });
                        } else {
                          // ✅ Variante simple — extraemos tipo desde producto.variante
                          const tipo = item.combinaciones?.[0]?.tipo || '';
                          const valor = item.combinaciones?.[0]?.valor || '';

                          setVarianteEditando({
                            id: item.id,
                            combinaciones: [{ tipo, valor }],
                            stock: item.cantidad,
                          });
                        }

                        setModalVarianteAbierto(true);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      className="text-red-500 hover:underline text-sm"
                      onClick={async () => {
                        if (!confirm('¿Estás seguro de eliminar esta combinación?')) return;

                        const res = await fetch(`/api/admin/inventario/${item.id}`, {
                          method: 'DELETE',
                        });

                        if (res.ok) {
                          alert('Combinación eliminada');
                          location.reload(); // o vuelve a llamar a fetchInventario()
                        } else {
                          alert('Error al eliminar combinación');
                        }
                      }}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-lg">Características del producto</h4>
            <Button onClick={() => setModalCaracteristicaAbierto(true)}>Agregar característica</Button>
          </div>

          {!producto.caracteristicas || producto.caracteristicas.length === 0 ? (
            <p className="text-sm text-gray-500">No hay características registradas</p>
          ) : (
            <ul className="space-y-1">
              {producto.caracteristicas?.map((car) => (
                <li
                  key={car.id}
                  className="border rounded px-3 py-2 text-sm text-gray-800 flex justify-between items-center"
                >
                  <span><strong>{car.clave}:</strong> {car.valor}</span>
                  <button
                    className="text-red-500 hover:underline text-sm"
                    onClick={async () => {
                      if (!confirm('¿Eliminar esta característica?')) return;
                      const res = await fetch(`/api/admin/caracteristicas/${car.id}`, {
                        method: 'DELETE',
                      });
                      if (res.ok) {
                        alert('Característica eliminada');
                        await fetchProducto();
                      } else {
                        alert('Error al eliminar característica');
                      }
                    }}
                  >
                    Eliminar
                  </button>
                </li>
              ))}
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
          variantesExistentes={producto.variante || []}
          onGuardar={async (variante) => {
            const esCombinacion = 'combinaciones' in variante;

            const url = variante.id
              ? `/api/admin/inventario/${variante.id}`
              : `/api/admin/inventario`;

            const res = await fetch(url, {
              method: variante.id ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...variante, productoId: producto.id }),
            });

            if (res.ok) {
              alert(esCombinacion
                ? "Combinación actualizada correctamente"
                : "Variante simple actualizada correctamente"
              );
              await fetchProducto();
              await fetchInventario();
              setModalVarianteAbierto(false);
              setVarianteEditando(null);
            } else {
              alert(esCombinacion
                ? "Error al actualizar combinación"
                : "Error al guardar variante simple"
              );
            }
          }}
        />

        <ModalCaracteristica
          abierto={modalCaracteristicaAbierto}
          onClose={() => {
            setModalCaracteristicaAbierto(false);
            setCaracteristicaEditando(null);
          }}
          caracteristica={caracteristicaEditando || {}}
          modo={caracteristicaEditando ? 'editar' : 'crear'}
          productoId={producto.id}
          onGuardar={async (caracteristica) => {
            const url = caracteristicaEditando
              ? `/api/admin/caracteristicas/${caracteristica.id}`
              : `/api/admin/caracteristicas`;

            const res = await fetch(url, {
              method: caracteristicaEditando ? 'PUT' : 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(caracteristica),
            });

            if (res.ok) {
              await fetchProducto();
              setModalCaracteristicaAbierto(false);
              setCaracteristicaEditando(null);
            } else {
              alert('Error al guardar característica');
            }
          }}
        />

      </div>
    </AdminLayout>
  );
}
