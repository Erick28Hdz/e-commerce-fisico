// types/variante.ts
export interface Variante {
  id?: string;
  tipo: string;       // 'color', 'talla', etc.
  nombre: string;     // 'Rojo', 'XL', etc.
  stock: number;
  productoId?: string;
  variantePrincipal?: string;
}