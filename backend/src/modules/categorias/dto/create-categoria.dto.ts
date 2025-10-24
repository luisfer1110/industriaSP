import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoriaDto {
  @ApiProperty({ example: 'Metales', description: 'Nombre único de la categoría' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @ApiProperty({ example: 'Productos de metal', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  descripcion?: string;
}