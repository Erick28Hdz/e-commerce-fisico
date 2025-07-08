// pages/api/admin/variantes/index.ts
import { prisma } from '@/lib/prisma';
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    try {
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
    const { tipo, nombre, stock, productoId, combinacion, tipo1, tipo2 } = req.body;

    try {
      // ✅ Si es una combinación
      if (Array.isArray(combinacion) && tipo1 && tipo2) {
        const [valor1, valor2] = combinacion;

        await prisma.inventory.create({
          data: {
            productoId,
            cantidad: stock,
            combinaciones: {
              create: [
                { tipo: tipo1, valor: valor1 },
                { tipo: tipo2, valor: valor2 },
              ],
            },
          },
        });

        return res.status(201).json({ message: 'Inventario combinado creado' });
      }

      // ✅ Variante simple
      if (!tipo || !nombre || !productoId) {
        return res.status(400).json({ message: 'Faltan campos requeridos' });
      }

      const nuevaVariante = await prisma.variante.create({
        data: {
          tipo,
          nombre,
          producto: {
            connect: { id: productoId },
          },
        },
      });

      if (typeof stock === 'number') {
        await prisma.inventory.create({
          data: {
            productoId,
            cantidad: stock,
            combinaciones: {
              create: [
                { tipo, valor: nombre },
              ],
            },
          },
        });
      }

      return res.status(201).json(nuevaVariante);
    } catch (error) {
      console.error('Error en POST /api/admin/variantes:', error);
      return res.status(500).json({ message: 'Error al crear variante o combinación' });
    }
  }
  return res.status(405).json({ message: 'Método no permitido' });
}
