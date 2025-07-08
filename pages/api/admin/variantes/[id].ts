// pages/api/admin/variantes/[id].ts
import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ message: 'ID inválido' });
  }

  if (req.method === 'GET') {
    try {
      const variante = await prisma.variante.findUnique({
        where: { id },
      });

      if (!variante) {
        return res.status(404).json({ message: 'Variante no encontrada' });
      }

      return res.status(200).json(variante);
    } catch (error) {
      return res.status(500).json({ message: 'Error al obtener la variante' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const { tipo, nombre, stock, productoId } = req.body;

      // 1. Actualizar la variante
      const actualizada = await prisma.variante.update({
        where: { id },
        data: { tipo, nombre },
      });

      // 2. Verificar si ya existe un inventario con esa combinación
      const inventarios = await prisma.inventory.findMany({
        where: {
          productoId,
        },
        include: {
          combinaciones: true,
        },
      });

      // Filtrar inventario con misma combinación de tipo + nombre
      const existente = inventarios.find((inv) =>
        inv.combinaciones.some(
          (v) => v.tipo === tipo && v.valor === nombre
        )
      );

      if (existente) {
        // 3. Si existe, actualizar la cantidad
        await prisma.inventory.update({
          where: { id: existente.id },
          data: { cantidad: stock },
        });
      } else {
        // 4. Si no existe, crear nuevo inventario con combinaciones
        await prisma.inventory.create({
          data: {
            productoId,
            cantidad: stock,
            combinaciones: {
              create: [
                {
                  tipo,
                  valor: nombre,
                },
              ],
            },
          },
        });
      }

      return res.status(200).json({ ...actualizada, stock });
    } catch (error) {
      console.error('Error actualizando variante:', error);
      return res.status(500).json({ message: 'Error al actualizar variante' });
    }
  }


  if (req.method === 'DELETE') {
    try {
      const variante = await prisma.variante.findUnique({
        where: { id },
      });

      if (!variante) {
        return res.status(404).json({ message: 'Variante no encontrada' });
      }

      // 1. Buscar todos los VarianteItem relacionados a esa variante
      const varianteItems = await prisma.varianteItem.findMany({
        where: {
          tipo: variante.tipo,
          valor: variante.nombre,
        },
      });

      const inventarioIds = [...new Set(varianteItems.map(item => item.inventoryId))];

      // 2. Eliminar los VarianteItem relacionados
      await prisma.varianteItem.deleteMany({
        where: {
          tipo: variante.tipo,
          valor: variante.nombre,
        },
      });

      // 3. Opcional: Eliminar inventarios que ya no tengan combinaciones
      for (const id of inventarioIds) {
        const combinaciones = await prisma.varianteItem.findMany({
          where: { inventoryId: id },
        });

        if (combinaciones.length === 0) {
          await prisma.inventory.delete({
            where: { id: String(id) },
          });
        }
      }

      // 4. Eliminar la variante del producto
      await prisma.variante.delete({
        where: { id },
      });

      return res.status(200).json({ message: 'Variante eliminada correctamente' });
    } catch (error) {
      console.error('Error al eliminar la variante:', error);
      return res.status(500).json({ message: 'Error al eliminar variante' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
