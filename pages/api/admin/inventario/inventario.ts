import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const inventario = await prisma.inventory.findMany({
      include: {
        producto: {
          select: {
            id: true,
            nombre: true,
            referencia: true,
            precio: true,
          },
        },
        combinaciones: true, // Esta es la relación correcta en tu modelo actual
      },
    });

    res.status(200).json(inventario);
  } catch (error) {
    console.error('❌ Error al obtener inventario:', error);
    res.status(500).json({ error: 'Error al obtener inventario' });
  }
}
