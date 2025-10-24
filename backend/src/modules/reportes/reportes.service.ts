import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateReporteDto } from './dto/create-reporte.dto';
import { UpdateReporteDto } from './dto/update-reporte.dto';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';

@Injectable()
export class ReportesService {
  constructor(private readonly prisma: PrismaService, private readonly monitoring: MonitoringGateway) {}

  async findAll() {
    return this.prisma.reporteProduccion.findMany({ include: { usuario: true, pedido: true }, orderBy: { id: 'desc' } });
  }

  async findOne(id: number) {
    const rep = await this.prisma.reporteProduccion.findUnique({ where: { id }, include: { usuario: true, pedido: true } });
    if (!rep) throw new NotFoundException('Reporte no encontrado');
    return rep;
  }

  async create(dto: CreateReporteDto) {
    const created = await this.prisma.reporteProduccion.create({ data: dto, include: { usuario: true, pedido: true } });
    this.monitoring.broadcastEvent('reporte:created', created);
    return created;
  }

  async update(id: number, dto: UpdateReporteDto) {
    const exists = await this.prisma.reporteProduccion.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Reporte no encontrado');
    const updated = await this.prisma.reporteProduccion.update({ where: { id }, data: dto, include: { usuario: true, pedido: true } });
    this.monitoring.broadcastEvent('reporte:updated', updated);
    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.reporteProduccion.delete({ where: { id } });
    this.monitoring.broadcastEvent('reporte:deleted', deleted);
    return deleted;
  }
}