import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/Button';

interface InventarioItem {
  id: string;
  cantidad: number;
  productoId: string;
  ubicacion?: string | null;
  bodegaId?: string | null;
  producto: {
    id: string;
    nombre: string;
    referencia: string;
    precio: number;
  };
  combinaciones: {
    id: string;
    tipo: string;
    valor: string;
    inventoryId: string;
  }[];
}

export default function InventarioPage() {
  const [inventario, setInventario] = useState<InventarioItem[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/admin/inventario/inventario')
      .then(res => res.json())
      .then(data => {
        console.log("Respuesta del backend:", data);
        if (Array.isArray(data)) {
          setInventario(data);
        } else {
          console.error("Datos inválidos:", data);
          setInventario([]);
        }
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al cargar inventario:", err);
        setInventario([]);
        setCargando(false);
      });
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-4">Inventario</h1>
      <p className="text-gray-600 mb-6">Aquí se gestiona el stock actual de cada producto.</p>

      {cargando ? (
        <p>Cargando inventario...</p>
      ) : (
        <table className="w-full text-left border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Producto</th>
              <th className="p-2">Referencia</th>
              <th className="p-2">Precio</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Variantes</th>
              <th className="p-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inventario.map((item) => (
              <tr key={item.id} className="border-t">
                <td className="p-2">{item.producto.nombre}</td>
                <td className="p-2">{item.producto.referencia}</td>
                <td className="p-2">${item.producto.precio.toFixed(2)}</td>
                <td className="p-2">{item.cantidad}</td>
                <td className="p-2 text-sm text-gray-700">
                  {item.combinaciones && item.combinaciones.length > 0 ? (
                    item.combinaciones.map((combo, index) => (
                      <div key={index}>
                        <strong className="capitalize">{combo.tipo}:</strong> {combo.valor}
                      </div>
                    ))
                  ) : (
                    <span>--</span>
                  )}
                </td>
                <td className="p-2">
                  <Button
                    variant="outline"
                    onClick={() => alert(`Editar stock para: ${item.producto.nombre}`)}
                  >
                    Editar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminLayout>
  );
}
