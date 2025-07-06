export interface Producto {
  id: string;
  nombre: string;
  slug: string;
  referencia: string;
  descripcion: string;
  precio: number;
  precioAntiguo?: number;
  descuento?: number;
  mensaje?: string;
  imagen: string;
  imagenesSecundarias: string[];
  categoria: string;
  tiempoEnvioDias?: number;
  ubicacion?: string;
  limiteStockVisible?: number;
  categoriaSlug?: string;
  color?: string;
  stock?: number;

  // 👇 ✅ Agrega esta propiedad para que funcione tu código
  Categoria?: {
    slug: string;
    nombre: string;
  };

  // Relaciones
  variante?: any[];
  inventory?: any[];
}
