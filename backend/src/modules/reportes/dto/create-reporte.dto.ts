import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReporteDto {
  @ApiProperty({ example: 50, description: 'Avance 0-100' })
  @IsInt()
  @Min(0)
  @Max(100)
  avance: number;

  @ApiProperty({ example: 'Progreso constante', required: false })
  @IsString()
  @IsOptional()
  observaciones?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  pedidoId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  usuarioId: number;
}