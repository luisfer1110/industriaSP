import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/equipment.dart';

class EquipmentInfoCard extends StatelessWidget {
  final Equipment equipment;
  final bool showActions;
  final VoidCallback? onTap;
  final VoidCallback? onMaintenancePressed;
  final VoidCallback? onReportPressed;

  const EquipmentInfoCard({
    super.key,
    required this.equipment,
    this.showActions = false,
    this.onTap,
    this.onMaintenancePressed,
    this.onReportPressed,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 4,
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header con nombre y estado
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          equipment.name,
                          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Código: ${equipment.code}',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ),
                  _buildStatusChip(),
                ],
              ),

              const SizedBox(height: 16),

              // Información básica
              _buildInfoRow(
                icon: Icons.category,
                label: 'Tipo',
                value: equipment.type,
              ),
              const SizedBox(height: 8),
              _buildInfoRow(
                icon: Icons.location_on,
                label: 'Ubicación',
                value: equipment.location,
              ),

              if (equipment.description != null) ...[
                const SizedBox(height: 8),
                _buildInfoRow(
                  icon: Icons.description,
                  label: 'Descripción',
                  value: equipment.description!,
                ),
              ],

              const SizedBox(height: 16),

              // Información de mantenimiento
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: equipment.needsMaintenance 
                      ? Colors.red.withOpacity(0.1)
                      : Colors.green.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(
                    color: equipment.needsMaintenance 
                        ? Colors.red.withOpacity(0.3)
                        : Colors.green.withOpacity(0.3),
                  ),
                ),
                child: Column(
                  children: [
                    Row(
                      children: [
                        Icon(
                          Icons.build,
                          size: 20,
                          color: equipment.needsMaintenance 
                              ? Colors.red[700]
                              : Colors.green[700],
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Mantenimiento',
                          style: TextStyle(
                            fontWeight: FontWeight.w600,
                            color: equipment.needsMaintenance 
                                ? Colors.red[700]
                                : Colors.green[700],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Último:',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.grey[600],
                                ),
                              ),
                              Text(
                                DateFormat('dd/MM/yyyy').format(equipment.lastMaintenance),
                                style: const TextStyle(
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Próximo:',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: Colors.grey[600],
                                ),
                              ),
                              Text(
                                DateFormat('dd/MM/yyyy').format(equipment.nextMaintenance),
                                style: TextStyle(
                                  fontWeight: FontWeight.w500,
                                  color: equipment.needsMaintenance 
                                      ? Colors.red[700]
                                      : null,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              // Tags
              if (equipment.tags.isNotEmpty) ...[
                const SizedBox(height: 12),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: equipment.tags.map((tag) => _buildTag(tag)).toList(),
                ),
              ],

              // Acciones
              if (showActions) ...[
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: onMaintenancePressed,
                        icon: const Icon(Icons.build, size: 18),
                        label: const Text('Mantenimiento'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Theme.of(context).primaryColor,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: onReportPressed,
                        icon: const Icon(Icons.report, size: 18),
                        label: const Text('Reportar'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Theme.of(context).primaryColor,
                          foregroundColor: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatusChip() {
    Color backgroundColor;
    Color textColor;
    IconData icon;

    switch (equipment.status) {
      case EquipmentStatus.operativo:
        backgroundColor = Colors.green;
        textColor = Colors.white;
        icon = Icons.check_circle;
        break;
      case EquipmentStatus.mantenimiento:
        backgroundColor = Colors.orange;
        textColor = Colors.white;
        icon = Icons.build;
        break;
      case EquipmentStatus.averiado:
        backgroundColor = Colors.red;
        textColor = Colors.white;
        icon = Icons.error;
        break;
      case EquipmentStatus.fuera_servicio:
        backgroundColor = Colors.grey;
        textColor = Colors.white;
        icon = Icons.block;
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            size: 16,
            color: textColor,
          ),
          const SizedBox(width: 4),
          Text(
            equipment.status.displayName,
            style: TextStyle(
              color: textColor,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow({
    required IconData icon,
    required String label,
    required String value,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(
          icon,
          size: 20,
          color: Colors.grey[600],
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                  fontWeight: FontWeight.w500,
                ),
              ),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildTag(String tag) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: Colors.blue.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: Colors.blue.withOpacity(0.3),
        ),
      ),
      child: Text(
        tag,
        style: TextStyle(
          fontSize: 12,
          color: Colors.blue[700],
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }
}

/// Widget compacto para mostrar información básica del equipo
class EquipmentCompactCard extends StatelessWidget {
  final Equipment equipment;
  final VoidCallback? onTap;

  const EquipmentCompactCard({
    super.key,
    required this.equipment,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: ListTile(
        onTap: onTap,
        leading: CircleAvatar(
          backgroundColor: _getStatusColor().withOpacity(0.2),
          child: Icon(
            _getStatusIcon(),
            color: _getStatusColor(),
          ),
        ),
        title: Text(
          equipment.name,
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${equipment.code} • ${equipment.location}'),
            if (equipment.needsMaintenance)
              Text(
                'Requiere mantenimiento',
                style: TextStyle(
                  color: Colors.red[700],
                  fontWeight: FontWeight.w500,
                ),
              ),
          ],
        ),
        trailing: Icon(
          Icons.qr_code,
          color: Colors.grey[600],
        ),
        isThreeLine: equipment.needsMaintenance,
      ),
    );
  }

  Color _getStatusColor() {
    switch (equipment.status) {
      case EquipmentStatus.operativo:
        return Colors.green;
      case EquipmentStatus.mantenimiento:
        return Colors.orange;
      case EquipmentStatus.averiado:
        return Colors.red;
      case EquipmentStatus.fuera_servicio:
        return Colors.grey;
    }
  }

  IconData _getStatusIcon() {
    switch (equipment.status) {
      case EquipmentStatus.operativo:
        return Icons.check_circle;
      case EquipmentStatus.mantenimiento:
        return Icons.build;
      case EquipmentStatus.averiado:
        return Icons.error;
      case EquipmentStatus.fuera_servicio:
        return Icons.block;
    }
  }
}