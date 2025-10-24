import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCotizacionDto } from './dto/create-cotizacion.dto';
import { UpdateCotizacionDto } from './dto/update-cotizacion.dto';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';
import { Prisma } from '@prisma/client';

@Injectable()
export class CotizacionesService {
  constructor(private readonly prisma: PrismaService, private readonly monitoring: MonitoringGateway) {}

  async findAll() {
    return this.prisma.cotizacion.findMany({
      include: { usuario: true },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const cot = await this.prisma.cotizacion.findUnique({ where: { id }, include: { usuario: true } });
    if (!cot) throw new NotFoundException('Cotización no encontrada');
    return cot;
  }

  async create(dto: CreateCotizacionDto) {
    const total = dto.detalles.reduce((sum, d) => sum + d.cantidad * d.precioUnitario, 0);
    const created = await this.prisma.cotizacion.create({
      data: {
        usuarioId: dto.usuarioId,
        totalEstimado: new Prisma.Decimal(total),
      },
      include: { usuario: true },
    });
    this.monitoring.broadcastEvent('cotizacion:created', created);
    return created;
  }

  async update(id: number, dto: UpdateCotizacionDto) {
    const exists = await this.prisma.cotizacion.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Cotización no encontrada');

    let total: number | undefined;
    if (dto.detalles && dto.detalles.length > 0) {
      total = dto.detalles.reduce((sum, d) => sum + d.cantidad * d.precioUnitario, 0);
    }

    const updated = await this.prisma.cotizacion.update({
      where: { id },
      data: {
        usuarioId: dto.usuarioId,
        ...(total !== undefined ? { totalEstimado: new Prisma.Decimal(total) } : {}),
      },
      include: { usuario: true },
    });
    this.monitoring.broadcastEvent('cotizacion:updated', updated);
    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.cotizacion.delete({ where: { id } });
    this.monitoring.broadcastEvent('cotizacion:deleted', deleted);
    return deleted;
  }
}