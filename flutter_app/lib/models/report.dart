class Report {
  final int taskId;
  final String comentario;
  final int porcentaje;
  final String? imagePath;

  Report({
    required this.taskId,
    required this.comentario,
    required this.porcentaje,
    this.imagePath,
  });

  Map<String, dynamic> toJson() => {
        'tareaId': taskId,
        'comentario': comentario,
        'porcentaje': porcentaje,
      };
}