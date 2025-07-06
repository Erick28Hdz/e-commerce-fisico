// pages/api/admin/variantes/[id].ts
import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const variante = await prisma.variante.findUnique({
        where: { id: String(id) },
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
        where: { id: String(id) },
        data: { tipo, nombre },
      });

      // 2. Actualizar o crear inventario
      await prisma.inventory.upsert({
        where: {
          productoId_variante1_variante2: {
            productoId,
            variante1: tipo,
            variante2: nombre,
          },
        },
        update: {
          cantidad: stock,
        },
        create: {
          productoId,
          variante1: tipo,
          variante2: nombre,
          cantidad: stock,
        },
      });

      return res.status(200).json({ ...actualizada, stock });
    } catch (error) {
      console.error('Error actualizando variante:', error);
      return res.status(500).json({ message: 'Error al actualizar variante' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
