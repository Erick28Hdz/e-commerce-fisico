import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ProductoImagen } from '@/components/productos/tarjeta/ProductoImagen';
import { Producto } from '@/types/producto';

interface Props {
  producto: Producto;
  fetchProducto: () => Promise<void>;
  establecerComoPrincipal: (url: string) => Promise<void>;
}

export default function ImagenesSecundarias({ producto, fetchProducto, establecerComoPrincipal }: Props) {
  return (
    <div>
      <h4 className="mb-2">Imágenes secundarias</h4>
      {producto.imagenesSecundarias?.length === 0 ? (
        <p className="text-gray-500">No hay imágenes secundarias.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {producto.imagenesSecundarias.map((url, i) => {
            const esPrincipal = producto.imagen === url;
            return (
              <div key={i} className={cn(
                "relative group border rounded shadow",
                esPrincipal ? 'border-[var(--color-principal)]' : 'border-[var(--color-bg-secondary)]'
              )}>
                <ProductoImagen src={url} alt={`Imagen secundaria ${i}`} className="h-32" />
                {esPrincipal && (
                  <div className="absolute top-1 left-1 text-xs px-2 py-1 rounded shadow"
                    style={{ backgroundColor: 'var(--color-principal)', color: 'var(--color-text-secondary)' }}>
                    Imagen principal
                  </div>
                )}
                <Button onClick={async () => {
                  if (!confirm("¿Estás seguro de eliminar esta imagen?")) return;
                  const res = await fetch(`/api/admin/productos/${producto.id}/imagenes`, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url }),
                  });
                  res.ok ? fetchProducto() : alert("Error al eliminar imagen");
                }} variant="destructive" size="icon" className="absolute top-1 right-1 p-1 text-xs">🗑️</Button>
                <Button onClick={() => establecerComoPrincipal(url)}
                  variant="default"
                  size="sm"
                  className={cn("absolute bottom-2 left-1/2 -translate-x-1/2", "max-w-[90%] w-fit px-3 py-1 text-xs", "opacity-0 group-hover:opacity-100 transition", "whitespace-nowrap text-center truncate shadow-md")}>
                  Elegir principal
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
