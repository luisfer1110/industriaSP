import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.usuario.findMany({
      select: { id: true, nombre: true, email: true, rol: true, estado: true, createdAt: true },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.usuario.findUnique({
      where: { id },
      select: { id: true, nombre: true, email: true, rol: true, estado: true, createdAt: true },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async create(dto: CreateUsuarioDto) {
    const exists = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (exists) throw new BadRequestException('El email ya está registrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        email: dto.email,
        passwordHash,
        rol: dto.rol,
        estado: dto.estado,
      },
      select: { id: true, nombre: true, email: true, rol: true, estado: true, createdAt: true },
    });
    return user;
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    const exists = await this.prisma.usuario.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Usuario no encontrado');

    let passwordHash: string | undefined;
    if ((dto as any).password) {
      passwordHash = await bcrypt.hash((dto as any).password, 10);
    }

    const updated = await this.prisma.usuario.update({
      where: { id },
      data: {
        nombre: dto.nombre,
        email: dto.email,
        rol: dto.rol,
        estado: dto.estado,
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: { id: true, nombre: true, email: true, rol: true, estado: true, createdAt: true },
    });
    return updated;
  }

  async remove(id: number) {
    await this.prisma.usuario.delete({ where: { id } });
    return { message: 'Usuario eliminado' };
  }
}