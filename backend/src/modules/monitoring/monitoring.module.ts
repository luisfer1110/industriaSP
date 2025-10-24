import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { MonitoringGateway } from './monitoring.gateway'
import { MonitoringService } from './monitoring.service'
import { MonitoringController } from './monitoring.controller'
import { DatabaseModule } from '../../database/database.module'

@Module({
  imports: [DatabaseModule, JwtModule.register({ secret: process.env.JWT_SECRET ?? 'dev-secret' })],
  providers: [MonitoringGateway, MonitoringService],
  controllers: [MonitoringController],
  exports: [MonitoringGateway, MonitoringService],
})
export class MonitoringModule {}