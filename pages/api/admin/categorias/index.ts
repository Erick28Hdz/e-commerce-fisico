import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      const categorias = await prisma.categoria.findMany();
      return res.status(200).json(categorias);
    } catch (error) {
      console.error('Error al obtener categorías', error);
      return res.status(500).json({ message: 'Error al obtener categorías' });
    }
  }

  if (req.method === 'POST') {
    const { nombre, slug, descripcion } = req.body;

    if (!nombre || !slug) {
      return res.status(400).json({ error: 'Faltan campos requeridos (nombre o slug)' });
    }

    try {
      const nuevaCategoria = await prisma.categoria.create({
        data: { nombre, slug, descripcion },
      });

      return res.status(201).json(nuevaCategoria);
    } catch (error) {
      console.error('Error creando categoría', error);
      return res.status(500).json({ error: 'Error creando categoría' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
