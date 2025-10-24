import { Module } from '@nestjs/common';
import { ProductosService } from './productos.service';
import { ProductosController } from './productos.controller';
import { DatabaseModule } from '../../database/database.module';
import { MonitoringModule } from '../monitoring/monitoring.module';

@Module({
  imports: [DatabaseModule, MonitoringModule],
  controllers: [ProductosController],
  providers: [ProductosService],
  exports: [ProductosService],
})
export class ProductosModule {}