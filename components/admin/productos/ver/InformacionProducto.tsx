import { Producto } from '@/types/producto';
import { CampoProducto } from '@/components/admin/productos/CampoProducto';

interface Props {
  producto: Producto;
}

export default function InformacionProducto({ producto }: Props) {
  return (
    <div className="space-y-2">
      <CampoProducto titulo="Categoría">{producto.Categoria?.nombre || '—'}</CampoProducto>
      <CampoProducto titulo="Referencia">{producto.referencia}</CampoProducto>
      <CampoProducto titulo="Slug">{producto.slug}</CampoProducto>
      <CampoProducto titulo="Descripción">{producto.descripcion}</CampoProducto>
      <CampoProducto titulo="Precio">${producto.precio.toFixed(2)}</CampoProducto>
      <CampoProducto titulo="Precio antiguo">
        {producto.precioAntiguo ? `$${producto.precioAntiguo.toFixed(2)}` : '—'}
      </CampoProducto>
      <CampoProducto titulo="Descuento">
        {producto.descuento ? `${producto.descuento}%` : '—'}
      </CampoProducto>
      <CampoProducto titulo="Mensaje">{producto.mensaje || '—'}</CampoProducto>
      <CampoProducto titulo="Stock total">
        {producto.inventory?.reduce((acc, i) => acc + (i.cantidad || 0), 0)}
      </CampoProducto>
      <CampoProducto titulo="Límite stock visible">{producto.limiteStockVisible || '—'}</CampoProducto>
      <CampoProducto titulo="Variantes del producto">
        <div className="space-y-1 flex gap-2">
          {producto.variante?.length ? (
            producto.variante.map((v, i) => {
              const colorHex = v.tipo === 'color'
                ? v.nombre?.match(/#(?:[0-9a-fA-F]{3}){1,2}/)?.[0] || ''
                : '';

              return (
                <div key={i} className="flex items-center gap-2">
                  {v.tipo === 'color' && colorHex ? (
                    <div
                      className="w-6 h-6 rounded-full border"
                      style={{ backgroundColor: colorHex }}
                      title={v.nombre}
                    />
                  ) : (
                    <>
                      <strong className="capitalize">{v.tipo}:</strong> {v.nombre}
                    </>
                  )}
                </div>
              );
            })
          ) : (
            <span>—</span>
          )}
        </div>
      </CampoProducto>

      <CampoProducto titulo="Ubicación">{producto.ubicacion || '—'}</CampoProducto>
      <CampoProducto titulo="Tiempo de envío">{producto.tiempoEnvioDias || '—'} días</CampoProducto>
    </div>
  );
}
