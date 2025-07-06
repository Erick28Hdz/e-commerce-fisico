// utils/variantesGlobales.ts

interface VarianteGlobal {
  tipo: string;
  valores: string[];
}

export const variantesGlobales: VarianteGlobal[] = [
  {
    tipo: 'color',
    valores: ['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF'],
  },
  {
    tipo: 'talla',
    valores: ['XS', 'S', 'M', 'L', 'XL'],
  },
  {
    tipo: 'capacidad',
    valores: ['64GB', '128GB', '256GB'],
  },
  {
    tipo: 'tamaño físico',
    valores: ['Pequeño', 'Mediano', 'Grande', 'XL'],
  },
  {
    tipo: 'material',
    valores: ['Algodón', 'Poliéster', 'Cuero', 'Metal'],
  },
  {
    tipo: 'resolución',
    valores: ['HD', 'Full HD', '2K', '4K', '8K'],
  },
  {
    tipo: 'velocidad',
    valores: ['3G', '4G', '5G', '7200RPM'],
  },
  {
    tipo: 'idioma',
    valores: ['Español', 'Inglés', 'Francés', 'Alemán'],
  },
  {
    tipo: 'conectividad',
    valores: ['WiFi', 'Bluetooth', 'USB-C', 'HDMI'],
  },
  {
    tipo: 'estilo',
    valores: ['Deportivo', 'Elegante', 'Casual', 'Vintage'],
  },
  {
    tipo: 'compatibilidad',
    valores: ['Windows', 'Mac', 'Linux', 'Android'],
  },
];
