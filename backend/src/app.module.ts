import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuariosModule } from './modules/usuarios/usuarios.module';
import { AuthModule } from './modules/auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { CategoriasModule } from './modules/categorias/categorias.module';
import { ProductosModule } from './modules/productos/productos.module';
import { CotizacionesModule } from './modules/cotizaciones/cotizaciones.module';
import { MonitoringModule } from './modules/monitoring/monitoring.module';
import { InventarioModule } from './modules/inventario/inventario.module';
import { PedidosModule } from './modules/pedidos/pedidos.module';
import { ReportesModule } from './modules/reportes/reportes.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    DatabaseModule,
    UsuariosModule,
    AuthModule,
    CategoriasModule,
    ProductosModule,
    CotizacionesModule,
    MonitoringModule,
    InventarioModule,
    PedidosModule,
    ReportesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
