// /pages/api/admin/productos/[id]/stock.ts
import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const inventario = await prisma.inventory.findMany({
        where: {
          productoId: String(id),
        },
      });

      return res.status(200).json(inventario);
    } catch (error) {
      console.error('Error obteniendo inventario:', error);
      return res.status(500).json({ message: 'Error obteniendo inventario' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
