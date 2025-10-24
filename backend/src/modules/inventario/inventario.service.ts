import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UpdateInventarioDto } from './dto/update-inventario.dto';
import { AjustarInventarioDto } from './dto/ajustar-inventario.dto';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';

@Injectable()
export class InventarioService {
  constructor(private readonly prisma: PrismaService, private readonly monitoring: MonitoringGateway) {}

  async findAll() {
    return this.prisma.inventario.findMany({ include: { producto: true }, orderBy: { updatedAt: 'desc' } });
  }

  async findOneByProducto(productoId: number) {
    const inv = await this.prisma.inventario.findUnique({ where: { productoId }, include: { producto: true } });
    if (!inv) throw new NotFoundException('Inventario no encontrado para el producto');
    return inv;
  }

  async upsert(productoId: number, dto: UpdateInventarioDto) {
    const existsProd = await this.prisma.producto.findUnique({ where: { id: productoId } });
    if (!existsProd) throw new BadRequestException('Producto no existe');

    const inv = await this.prisma.inventario.upsert({
      where: { productoId },
      update: { stockActual: dto.stockActual, ubicacion: dto.ubicacion, estado: dto.estado },
      create: { productoId, stockActual: dto.stockActual ?? 0, ubicacion: dto.ubicacion, estado: dto.estado },
      include: { producto: true },
    });
    this.monitoring.broadcastEvent('inventario:upsert', inv);
    return inv;
  }

  async ajustar(productoId: number, dto: AjustarInventarioDto) {
    const inv = await this.prisma.inventario.findUnique({ where: { productoId } });
    if (!inv) throw new NotFoundException('Inventario no encontrado');
    if (inv.stockActual + dto.delta < 0) throw new BadRequestException('No puede ser negativo');

    const updated = await this.prisma.inventario.update({ where: { productoId }, data: { stockActual: { increment: dto.delta } } });
    // Mantener stock producto en sincronía también
    if (dto.delta !== 0) {
      await this.prisma.producto.update({ where: { id: productoId }, data: { stock: { increment: dto.delta } } });
    }
    this.monitoring.broadcastEvent('inventario:ajustado', { productoId, delta: dto.delta, updated });
    return updated;
  }
}