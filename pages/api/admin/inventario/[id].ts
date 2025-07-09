// pages/api/admin/inventario/[id].ts
import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { stock, combinaciones } = req.body;

    try {
      // 1. Actualizar cantidad de inventario
      const inventarioActualizado = await prisma.inventory.update({
        where: { id: String(id) },
        data: { cantidad: stock },
      });

      // 2. Eliminar combinaciones anteriores
      await prisma.varianteItem.deleteMany({
        where: { inventoryId: String(id) },
      });

      // 3. Insertar nuevas combinaciones
      if (Array.isArray(combinaciones)) {
        await prisma.varianteItem.createMany({
          data: combinaciones.map(combo => ({
            tipo: combo.tipo,
            valor: combo.valor,
            inventoryId: String(id),
          })),
        });
      }

      return res.status(200).json({ mensaje: 'Combinación actualizada correctamente' });
    } catch (error) {
      console.error('Error al actualizar combinación:', error);
      return res.status(500).json({ error: 'Error al actualizar combinación' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query.id);

      // 🔴 Elimina las combinaciones primero
      await prisma.varianteItem.deleteMany({
        where: {
          inventoryId: id,
        },
      });

      // ✅ Luego elimina el inventario
      await prisma.inventory.delete({
        where: { id },
      });

      res.status(200).json({ mensaje: 'Eliminado' });
    } catch (error) {
      console.error('Error al eliminar combinación:', error);
      res.status(500).json({ error: 'Error al eliminar' });
    }
  }

  return res.status(405).json({ error: `Método ${req.method} no permitido` });
}
