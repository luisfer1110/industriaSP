import { ApiProperty } from '@nestjs/swagger';
import { PedidoEstado } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdatePedidoEstadoDto {
  @ApiProperty({ example: 'EN_PROCESO', enum: PedidoEstado })
  @IsEnum(PedidoEstado)
  estado: PedidoEstado;
}