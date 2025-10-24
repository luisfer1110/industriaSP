import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class AjustarInventarioDto {
  @ApiProperty({ example: -3, description: 'Delta a aplicar sobre stockActual (puede ser negativo o positivo)' })
  @IsInt()
  delta: number;
}