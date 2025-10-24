import { Body, Controller, Get, Param, ParseIntPipe, Patch, Put, UseGuards } from '@nestjs/common';
import { InventarioService } from './inventario.service';
import { UpdateInventarioDto } from './dto/update-inventario.dto';
import { AjustarInventarioDto } from './dto/ajustar-inventario.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Rol } from '@prisma/client';

@ApiTags('inventario')
@ApiBearerAuth()
@Controller('inventario')
export class InventarioController {
  constructor(private readonly inventarioService: InventarioService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.inventarioService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':productoId')
  findOne(@Param('productoId', ParseIntPipe) productoId: number) {
    return this.inventarioService.findOneByProducto(productoId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  @Put(':productoId')
  upsert(@Param('productoId', ParseIntPipe) productoId: number, @Body() dto: UpdateInventarioDto) {
    return this.inventarioService.upsert(productoId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Rol.ADMIN)
  @Patch(':productoId/ajustar')
  ajustar(@Param('productoId', ParseIntPipe) productoId: number, @Body() dto: AjustarInventarioDto) {
    return this.inventarioService.ajustar(productoId, dto);
  }
}