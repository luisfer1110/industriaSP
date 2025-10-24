import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // Endpoint temporal para que la app Flutter pueda obtener tareas asignadas
  // En producción, esto debería moverse a un módulo propio (TareasModule) y leer de base de datos
  @Get('tareas/asignadas')
  getAssignedTasks() {
    const now = new Date().toISOString();
    return [
      { id: 1, titulo: 'Revisión de línea 1', descripcion: 'Inspeccionar maquinaria', estado: 'pendiente', fechaAsignacion: now },
      { id: 2, titulo: 'Limpieza de zona A', descripcion: 'Coordinar equipo de limpieza', estado: 'en_proceso', fechaAsignacion: now },
      { id: 3, titulo: 'Reporte de incidente', descripcion: 'Completar informe y adjuntar evidencia', estado: 'finalizado', fechaAsignacion: now },
    ];
  }
}
