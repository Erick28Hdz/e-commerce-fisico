import type { Caracteristica } from './Caracteristica'; 
import type { Variante } from './variante';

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
  categoria: string; // ID o slug de categoría
  tiempoEnvioDias?: number;
  ubicacion?: string;
  limiteStockVisible?: number;
  color?: string;
  stock?: number;

  // Características del producto (mejor tipado)
  caracteristicas?: Caracteristica[];

  // Relación opcional con entidad de categoría
  Categoria?: {
    slug: string;
    nombre: string;
  };

  // Variantes del producto (ej: color, talla, etc.)
  variante?: Variante[];

  // Inventario por combinaciones
  inventory?: {
    combinaciones: any;
    variante1: string | null;
    variante2: string | null;
    cantidad: number;
  }[];
}
