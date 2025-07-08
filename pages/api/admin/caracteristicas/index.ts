import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '@/lib/prisma'; // Asegúrate de que tengas tu cliente Prisma en este archivo

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const caracteristicas = await prisma.caracteristicaGlobal.findMany({
        include: {
          categorias: true,
        },
        orderBy: {
          clave: 'asc',
        },
      });
      res.status(200).json(caracteristicas);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener características' });
    }
  }

  else if (req.method === 'POST') {
    const { clave, valores, categoriaSlugs } = req.body;

    if (!clave || !Array.isArray(valores) || valores.length === 0) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    try {
      const caracteristica = await prisma.caracteristicaGlobal.create({
        data: {
          clave,
          valores,
          categorias: {
            connect: categoriaSlugs.map((slug: string) => ({ slug })),
          },
        },
      });

      res.status(201).json(caracteristica);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al crear la característica' });
    }
  }

  else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Método ${req.method} no permitido`);
  }
}
