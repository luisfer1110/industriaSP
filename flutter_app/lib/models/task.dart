enum TaskStatus { pendiente, enProceso, finalizado }

class Task {
  final int id;
  final String titulo;
  final String descripcion;
  final TaskStatus estado;
  final DateTime? fechaAsignacion;

  Task({
    required this.id,
    required this.titulo,
    required this.descripcion,
    required this.estado,
    this.fechaAsignacion,
  });

  factory Task.fromJson(Map<String, dynamic> json) {
    final estadoStr = (json['estado'] ?? json['status'] ?? 'pendiente').toString().toLowerCase();
    TaskStatus status;
    switch (estadoStr) {
      case 'en_proceso':
      case 'enproceso':
      case 'in_progress':
        status = TaskStatus.enProceso;
        break;
      case 'finalizado':
      case 'completed':
        status = TaskStatus.finalizado;
        break;
      default:
        status = TaskStatus.pendiente;
    }
    return Task(
      id: json['id'] is int ? json['id'] : int.tryParse('${json['id']}') ?? 0,
      titulo: json['titulo'] ?? json['title'] ?? 'Tarea',
      descripcion: json['descripcion'] ?? json['description'] ?? '',
      estado: status,
      fechaAsignacion: json['fechaAsignacion'] != null
          ? DateTime.tryParse(json['fechaAsignacion'])
          : null,
    );
  }
}