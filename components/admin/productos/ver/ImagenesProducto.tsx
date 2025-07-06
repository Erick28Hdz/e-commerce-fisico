import { ProductoImagen } from '@/components/productos/tarjeta/ProductoImagen';

interface Props {
  imagen: string;
}

export default function ImagenesProducto({ imagen }: Props) {
  return (
    <div className="space-y-2">
      <h4>Imagen principal</h4>
      <ProductoImagen src={imagen} alt="Imagen principal" className="h-64" />
    </div>
  );
}
