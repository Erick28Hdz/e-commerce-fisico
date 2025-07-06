import { PrismaClient, Prisma } from '@prisma/client';
import { variantesGlobales } from '../utils/variantesGlobales';

const prisma = new PrismaClient();

const relacionCategoriaVariante: Record<string, string[]> = {
  ropa: ['color', 'talla', 'material', 'estilo'],
  electronica: ['color', 'capacidad', 'velocidad', 'conectividad', 'compatibilidad'],
  laptops: ['color', 'capacidad', 'resolución', 'conectividad', 'compatibilidad', 'idioma'],
};

async function main() {
  console.log('🌱 Iniciando seed de variantes...');

  // Crear o actualizar variantes
  for (const variante of variantesGlobales) {
    await prisma.varianteTipo.upsert({
      where: { tipo: variante.tipo } as Prisma.VarianteTipoWhereUniqueInput,
      update: {},
      create: {
        tipo: variante.tipo,
        valores: variante.valores,
      },
    });
  }

  // Asociar variantes con categorías
  for (const [nombreCategoria, tiposVariante] of Object.entries(relacionCategoriaVariante)) {
    const categoria = await prisma.categoria.findUnique({
      where: { slug: nombreCategoria },
    });

    if (!categoria) {
      console.warn(`⚠️ Categoría no encontrada: ${nombreCategoria}`);
      continue;
    }

    for (const tipo of tiposVariante) {
      const variante = await prisma.varianteTipo.findUnique({
        where: { tipo },
      });

      if (!variante) continue;

      await prisma.categoria.update({
        where: { slug: categoria.slug },
        data: {
          varianteTipos: {
            connect: { id: variante.id },
          },
        },
      });
    }
  }

  console.log('✅ Seed completado con relaciones de variantes por categoría');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed de variantes', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
