// pages/api/admin/variantes/por-producto/[id].ts
import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const variantes = await prisma.variante.findMany({
        where: { productoId: String(id) },
      });
      return res.status(200).json(variantes);
    } catch (error) {
      return res.status(500).json({ message: 'Error al obtener variantes del producto' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
