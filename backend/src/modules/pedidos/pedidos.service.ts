import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoEstadoDto } from './dto/update-pedido-estado.dto';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';
import { Prisma } from '@prisma/client';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService, private readonly monitoring: MonitoringGateway) {}

  async findAll() {
    return this.prisma.pedido.findMany({
      include: { usuario: true, detalles: { include: { producto: true } } },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({ include: { usuario: true, detalles: { include: { producto: true } } }, where: { id } });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    return pedido;
  }

  async create(dto: CreatePedidoDto) {
    if (!dto.detalles?.length) throw new BadRequestException('El pedido requiere al menos un detalle');

    return this.prisma.$transaction(async (tx) => {
      // Calcular subtotales y validar stock
      const detallesCalculados = [] as { productoId: number; cantidad: number; subtotal: number }[];
      let total = 0;
      for (const d of dto.detalles) {
        const prod = await tx.producto.findUnique({ where: { id: d.productoId } });
        if (!prod) throw new BadRequestException(`Producto ${d.productoId} no existe`);
        if (prod.stock < d.cantidad) throw new BadRequestException(`Stock insuficiente para producto ${prod.nombre}`);
        const unitPrice = Number(prod.precio);
        const subtotal = unitPrice * d.cantidad;
        total += subtotal;
        detallesCalculados.push({ productoId: d.productoId, cantidad: d.cantidad, subtotal });
      }

      const pedido = await tx.pedido.create({
        data: {
          usuarioId: dto.usuarioId,
          total: new Prisma.Decimal(total),
          detalles: {
            create: detallesCalculados.map((dc) => ({ productoId: dc.productoId, cantidad: dc.cantidad, subtotal: new Prisma.Decimal(dc.subtotal) })),
          },
        },
        include: { usuario: true, detalles: { include: { producto: true } } },
      });

      // Descontar stock y actualizar inventario
      for (const dc of detallesCalculados) {
        await tx.producto.update({ where: { id: dc.productoId }, data: { stock: { decrement: dc.cantidad } } });
        const inv = await tx.inventario.findUnique({ where: { productoId: dc.productoId } });
        if (inv) {
          await tx.inventario.update({ where: { productoId: dc.productoId }, data: { stockActual: { decrement: dc.cantidad } } });
        }
      }

      this.monitoring.broadcastEvent('pedido:created', pedido);
      return pedido;
    });
  }

  async updateEstado(id: number, dto: UpdatePedidoEstadoDto) {
    const exists = await this.prisma.pedido.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Pedido no encontrado');
    const updated = await this.prisma.pedido.update({ where: { id }, data: { estado: dto.estado } });
    this.monitoring.broadcastEvent('pedido:estado', updated);
    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.pedido.delete({ where: { id } });
    this.monitoring.broadcastEvent('pedido:deleted', deleted);
    return deleted;
  }
}