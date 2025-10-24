import 'package:flutter/material.dart';
import '../models/task.dart';

class TaskCard extends StatelessWidget {
  final Task task;
  final VoidCallback? onTap;

  const TaskCard({super.key, required this.task, this.onTap});

  String get statusLabel {
    switch (task.estado) {
      case TaskStatus.enProceso:
        return 'En proceso';
      case TaskStatus.finalizado:
        return 'Finalizado';
      case TaskStatus.pendiente:
      default:
        return 'Pendiente';
    }
  }

  Color get statusColor {
    switch (task.estado) {
      case TaskStatus.enProceso:
        return Colors.orange;
      case TaskStatus.finalizado:
        return Colors.green;
      case TaskStatus.pendiente:
      default:
        return Colors.blueGrey;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        title: Text(task.titulo, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(task.descripcion),
        trailing: Chip(label: Text(statusLabel), backgroundColor: statusColor.withOpacity(0.15)),
        onTap: onTap,
      ),
    );
  }
}