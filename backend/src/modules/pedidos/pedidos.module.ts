import { Module } from '@nestjs/common';
import { PedidosService } from './pedidos.service';
import { PedidosController } from './pedidos.controller';
import { DatabaseModule } from '../../database/database.module';
import { MonitoringModule } from '../monitoring/monitoring.module';

@Module({
  imports: [DatabaseModule, MonitoringModule],
  controllers: [PedidosController],
  providers: [PedidosService],
  exports: [PedidosService],
})
export class PedidosModule {}