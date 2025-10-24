import { Module } from '@nestjs/common';
import { InventarioService } from './inventario.service';
import { InventarioController } from './inventario.controller';
import { DatabaseModule } from '../../database/database.module';
import { MonitoringModule } from '../monitoring/monitoring.module';

@Module({
  imports: [DatabaseModule, MonitoringModule],
  providers: [InventarioService],
  controllers: [InventarioController],
  exports: [InventarioService],
})
export class InventarioModule {}