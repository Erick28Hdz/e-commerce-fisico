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
        <div className="space-y-2">
          {producto.inventory?.length ? (
            (() => {
              const todasCombinaciones = producto.inventory.flatMap(i => i.combinaciones);
              const tiposUnicos = [...new Set(todasCombinaciones.map(c => c.tipo))];

              return tiposUnicos.map(tipo => {
                const valoresUnicos = [
                  ...new Set(
                    todasCombinaciones
                      .filter(c => c.tipo === tipo)
                      .map(c => c.valor)
                  )
                ];

                return (
                  <div key={tipo}>
                    <div className="font-semibold capitalize">{tipo}:</div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {valoresUnicos.map((valor, i) => {
                        const colorHex = tipo === 'color'
                          ? valor.match(/#(?:[0-9a-fA-F]{3}){1,2}/)?.[0] || ''
                          : '';

                        return (
                          <div key={i} className="flex items-center gap-1">
                            {tipo === 'color' && colorHex ? (
                              <div
                                className="w-6 h-6 rounded-full border"
                                style={{ backgroundColor: colorHex }}
                                title={valor}
                              />
                            ) : (
                              <span className="bg-gray-100 text-sm px-2 py-1 rounded">{valor}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              });
            })()
          ) : (
            <span>—</span>
          )}
        </div>
      </CampoProducto>
      <CampoProducto titulo="Características del producto">
        {producto.caracteristicas?.length ? (
          <ul className="list-disc list-inside space-y-1">
            {producto.caracteristicas.map((c) => (
              <li key={c.id}>
                <strong className="capitalize">{c.clave}:</strong> {c.valor}
              </li>
            ))}
          </ul>
        ) : (
          <span>—</span>
        )}
      </CampoProducto>

      <CampoProducto titulo="Ubicación">{producto.ubicacion || '—'}</CampoProducto>
      <CampoProducto titulo="Tiempo de envío">{producto.tiempoEnvioDias || '—'} días</CampoProducto>
    </div>
  );
}
