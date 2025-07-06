import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { slug } = req.query;

  if (typeof slug !== 'string') {
    return res.status(400).json({ message: 'Slug inválido' });
  }

  if (req.method === 'DELETE') {
    try {
      await prisma.categoria.delete({ where: { slug } });
      return res.status(204).end();
    } catch (e) {
      return res.status(500).json({ message: 'Error al eliminar categoría' });
    }
  }

  if (req.method === 'PUT') {
    const { nombre, descripcion } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: 'Nombre es requerido' });
    }

    try {
      const actualizada = await prisma.categoria.update({
        where: { slug },
        data: { nombre, descripcion },
      });
      return res.status(200).json(actualizada);
    } catch (e) {
      return res.status(500).json({ message: 'Error al actualizar categoría' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
