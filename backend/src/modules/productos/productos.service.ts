import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { MonitoringGateway } from '../monitoring/monitoring.gateway';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductosService {
  constructor(private readonly prisma: PrismaService, private readonly monitoring: MonitoringGateway) {}

  async findAll(q?: string) {
    return this.prisma.producto.findMany({
      where: q
        ? {
            OR: [
              { nombre: { contains: q } },
              { descripcion: { contains: q } },
            ],
          }
        : undefined,
      include: { categoria: true },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const prod = await this.prisma.producto.findUnique({ where: { id }, include: { categoria: true } });
    if (!prod) throw new NotFoundException('Producto no encontrado');
    return prod;
  }

  async create(dto: CreateProductoDto) {
    const created = await this.prisma.producto.create({
      data: {
        nombre: dto.nombre,
        descripcion: dto.descripcion,
        precio: new Prisma.Decimal(dto.precio),
        stock: dto.stock,
        imagen: dto.imagen,
        categoriaId: dto.categoriaId,
      },
      include: { categoria: true },
    });
    this.monitoring.broadcastEvent('producto:created', created);
    return created;
  }

  async update(id: number, dto: UpdateProductoDto) {
    const exists = await this.prisma.producto.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Producto no encontrado');
    const data: any = {
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      stock: dto.stock,
      imagen: dto.imagen,
      categoriaId: dto.categoriaId,
    };
    if (dto.precio !== undefined) {
      data.precio = new Prisma.Decimal(dto.precio);
    }
    const updated = await this.prisma.producto.update({ where: { id }, data, include: { categoria: true } });
    this.monitoring.broadcastEvent('producto:updated', updated);
    return updated;
  }

  async remove(id: number) {
    const deleted = await this.prisma.producto.delete({ where: { id } });
    this.monitoring.broadcastEvent('producto:deleted', deleted);
    return deleted;
  }
}