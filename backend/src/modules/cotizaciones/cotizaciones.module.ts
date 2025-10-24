import { Module } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesController } from './cotizaciones.controller';
import { DatabaseModule } from '../../database/database.module';
import { MonitoringModule } from '../monitoring/monitoring.module';

@Module({
  imports: [DatabaseModule, MonitoringModule],
  controllers: [CotizacionesController],
  providers: [CotizacionesService],
  exports: [CotizacionesService],
})
export class CotizacionesModule {}