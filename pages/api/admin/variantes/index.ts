// pages/api/admin/variantes/index.ts
import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
      // Aquí asumimos que tienes un modelo `varianteGlobal` o algo similar
      const variantesGlobales = await prisma.varianteTipo.findMany({
        include: { categorias: true },
      });

      return res.status(200).json(variantesGlobales);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Error al obtener variantes globales' });
    }
  }

  if (req.method === 'POST') {
    const { tipo, nombre, stock, productoId } = req.body;

    if (!tipo || !nombre || !productoId || stock == null) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    try {
      // 1. Crear la variante
      const nuevaVariante = await prisma.variante.create({
        data: {
          tipo,
          nombre,
          producto: {
            connect: { id: productoId }
          }
        }
      });

      // 2. Crear el inventario correspondiente
      await prisma.inventory.create({
        data: {
          productoId,
          cantidad: stock,
          variante1: tipo, // o variante2 si lo prefieres
        }
      });

      return res.status(201).json(nuevaVariante);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Error al crear variante' });
    }
  }

  return res.status(405).json({ message: 'Método no permitido' });
}
