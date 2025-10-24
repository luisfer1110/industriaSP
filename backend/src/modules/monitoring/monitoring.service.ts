import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MonitoringService {
  constructor(private readonly prisma: PrismaService) {}

  async getMetrics() {
    const [productos, categorias, pedidos, cotizaciones, inventarioTotal] = await Promise.all([
      this.prisma.producto.count(),
      this.prisma.categoria.count(),
      this.prisma.pedido.count(),
      this.prisma.cotizacion.count(),
      this.prisma.inventario.aggregate({ _sum: { stockActual: true } }),
    ]);

    return {
      productos,
      categorias,
      pedidos,
      cotizaciones,
      inventarioTotal: inventarioTotal._sum?.stockActual ?? 0,
      timestamp: new Date().toISOString(),
    };
  }
}