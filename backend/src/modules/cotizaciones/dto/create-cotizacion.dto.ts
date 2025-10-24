import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNumber, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CotizacionDetalleDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  productoId: number;

  @ApiProperty({ example: 5 })
  @IsInt()
  @Min(1)
  cantidad: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(0)
  precioUnitario: number;
}

export class CreateCotizacionDto {
  @ApiProperty({ type: [CotizacionDetalleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CotizacionDetalleDto)
  detalles: CotizacionDetalleDto[];

  @ApiProperty({ example: 1 })
  @IsInt()
  usuarioId: number;
}