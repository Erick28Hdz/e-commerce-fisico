import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const inventario = await prisma.inventory.findMany({
        include: {
          producto: true,
        },
      });

      res.status(200).json(inventario);
    } catch (error) {
      console.error("❌ Error al obtener inventario:", error);
      res.status(500).json({ error: 'Error al obtener inventario' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
