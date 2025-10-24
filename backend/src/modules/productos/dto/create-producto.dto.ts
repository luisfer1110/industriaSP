import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateProductoDto {
  @ApiProperty({ example: 'Acero laminado' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @ApiProperty({ example: 'Lamina de acero de alta resistencia', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  descripcion?: string;

  @ApiProperty({ example: 199.99 })
  @IsNumber()
  @Min(0)
  precio: number;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'https://example.com/imagen.jpg', required: false, description: 'URL de la imagen (opcional si se sube archivo)' })
  @IsString()
  @IsOptional()
  imagen?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  categoriaId: number;
}