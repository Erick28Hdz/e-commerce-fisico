import { prisma } from '@/lib/prisma';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { cantidad } = req.body;
    if (typeof cantidad !== 'number') {
      return res.status(400).json({ error: 'Cantidad inválida' });
    }

    try {
      const actualizado = await prisma.inventory.update({
        where: { id: id as string },
        data: { cantidad },
      });

      res.status(200).json(actualizado);
    } catch (err) {
      res.status(500).json({ error: 'Error al actualizar el inventario' });
    }
  } else {
    res.setHeader('Allow', ['PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
