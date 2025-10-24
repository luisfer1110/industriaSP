import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:syncfusion_flutter_charts/charts.dart';
import '../../providers/task_provider.dart';
import '../../models/task.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final taskState = ref.watch(taskProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Panel de producción'),
        actions: [
          IconButton(
            onPressed: () => Navigator.of(context).pushNamed('/notificaciones'),
            icon: const Icon(Icons.notifications),
          ),
          IconButton(
            onPressed: () => Navigator.of(context).pushNamed('/perfil'),
            icon: const Icon(Icons.person),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => ref.read(taskProvider.notifier).fetchAssigned(),
        child: ListView(
          padding: const EdgeInsets.all(12),
          children: [
            Row(
              children: [
                _StatCard(label: 'Pendientes', value: taskState.tasks.where((t) => t.estado == TaskStatus.pendiente).length, color: Colors.blueGrey),
                _StatCard(label: 'En proceso', value: taskState.tasks.where((t) => t.estado == TaskStatus.enProceso).length, color: Colors.orange),
                _StatCard(label: 'Finalizadas', value: taskState.tasks.where((t) => t.estado == TaskStatus.finalizado).length, color: Colors.green),
              ],
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(12.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Avances', style: TextStyle(fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    SizedBox(
                      height: 220,
                      child: SfCartesianChart(
                        primaryXAxis: CategoryAxis(),
                        series: [
                          ColumnSeries<ChartData, String>(
                            dataSource: _buildChart(taskState.tasks),
                            xValueMapper: (d, _) => d.label,
                            yValueMapper: (d, _) => d.value,
                            color: Theme.of(context).colorScheme.primary,
                          )
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            // Acciones rápidas
            Row(
              children: [
                Expanded(
                  child: _buildQuickActionCard(
                    context,
                    'Ver tareas asignadas',
                    Icons.assignment,
                    Colors.blue,
                    () => Navigator.of(context).pushNamed('/tareas'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildQuickActionCard(
                    context,
                    'Escanear Equipo',
                    Icons.qr_code_scanner,
                    Colors.purple,
                    () => Navigator.of(context).pushNamed('/scanner'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: _buildQuickActionCard(
                    context,
                    'Checklist',
                    Icons.checklist,
                    Colors.orange,
                    () => Navigator.pushNamed(context, '/checklist'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildQuickActionCard(
                    context,
                    'Reportes',
                    Icons.trending_up,
                    Colors.green,
                    () => Navigator.of(context).pushNamed('/reportes'),
                  ),
                ),
              ],
            ),
            if (taskState.loading) const Padding(padding: EdgeInsets.all(12), child: LinearProgressIndicator()),
            if (taskState.error != null)
              Padding(
                padding: const EdgeInsets.all(12),
                child: Text('Error: ${taskState.error}', style: const TextStyle(color: Colors.red)),
              ),
          ],
        ),
      ),
    );
  }

  List<ChartData> _buildChart(List<Task> tasks) {
    return [
      ChartData('Pendientes', tasks.where((t) => t.estado == TaskStatus.pendiente).length.toDouble()),
      ChartData('Proceso', tasks.where((t) => t.estado == TaskStatus.enProceso).length.toDouble()),
      ChartData('Finalizadas', tasks.where((t) => t.estado == TaskStatus.finalizado).length.toDouble()),
    ];
  }

  Widget _buildQuickActionCard(
    BuildContext context,
    String title,
    IconData icon,
    Color color,
    VoidCallback onTap,
  ) {
    return Card(
      elevation: 2,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(
                  icon,
                  color: color,
                  size: 28,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                title,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final int value;
  final Color color;
  const _StatCard({required this.label, required this.value, required this.color});
  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(12.0),
          child: Column(
            children: [
              Text(label),
              const SizedBox(height: 4),
              Text('$value', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: color)),
            ],
          ),
        ),
      ),
    );
  }
}

class ChartData {
  final String label;
  final double value;
  ChartData(this.label, this.value);
}