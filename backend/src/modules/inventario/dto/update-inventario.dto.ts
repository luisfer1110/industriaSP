import { ApiProperty } from '@nestjs/swagger';
import { InventarioEstado } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateInventarioDto {
  @ApiProperty({ example: 50, required: false })
  @IsInt()
  @Min(0)
  stockActual?: number;

  @ApiProperty({ example: 'Depósito A', required: false })
  @IsString()
  @IsOptional()
  ubicacion?: string;

  @ApiProperty({ example: 'DISPONIBLE', enum: InventarioEstado, required: false })
  @IsEnum(InventarioEstado)
  @IsOptional()
  estado?: InventarioEstado;
}