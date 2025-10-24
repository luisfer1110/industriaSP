import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  // Conexión perezosa: Prisma se conecta al primer query.
  // Puedes llamar manualmente a $connect() en producción.

  async onModuleDestroy() {
    await this.$disconnect();
  }
}