// utils/colorNames.ts
const colorMap: Record<string, string> = {
  "#000000": "Negro",
  "#FFFFFF": "Blanco",
  "#FF0000": "Rojo",
  "#00FF00": "Verde",
  "#0000FF": "Azul",
  "#FFFF00": "Amarillo",
  "#FFA500": "Naranja",
  "#800080": "Morado",
  "#A52A2A": "Marrón",
  "#808080": "Gris",
  "#FFC0CB": "Rosa",
  "#008080": "Turquesa",
  // Agrega más según necesites
};

export function getNombreColor(hex: string): string {
  return colorMap[hex.toUpperCase()] || hex;
}
