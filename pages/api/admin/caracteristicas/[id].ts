import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== 'string') {
    return res.status(400).json({ error: 'ID inválido' });
  }

  if (req.method === 'PUT') {
    const { clave, valores, categoriaSlugs } = req.body;

    if (!clave || !Array.isArray(valores) || valores.length === 0) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    try {
      const updated = await prisma.caracteristicaGlobal.update({
        where: { id },
        data: {
          clave,
          valores,
          categorias: {
            set: [], // Limpia relaciones anteriores
            connect: categoriaSlugs.map((slug: string) => ({ slug })),
          },
        },
      });

      res.status(200).json(updated);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al actualizar' });
    }
  }

  else if (req.method === 'DELETE') {
    try {
      await prisma.caracteristicaGlobal.delete({
        where: { id },
      });
      res.status(204).end();
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al eliminar' });
    }
  }

  else {
    res.setHeader('Allow', ['PUT', 'DELETE']);
    res.status(405).end(`Método ${req.method} no permitido`);
  }
}
