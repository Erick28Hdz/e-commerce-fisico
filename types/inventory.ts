export interface Inventory {
  id: string;
  cantidad: number;
  productoId: string;
  ubicacion: string | null; // si tienes ubicación en DB
  bodegaId: string | null; // si manejas bodegas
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
