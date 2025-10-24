import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/checklist.dart';
import '../providers/checklist_provider.dart';
import 'checklist_screen.dart';

class ChecklistListScreen extends ConsumerStatefulWidget {
  const ChecklistListScreen({super.key});

  @override
  ConsumerState<ChecklistListScreen> createState() => _ChecklistListScreenState();
}

class _ChecklistListScreenState extends ConsumerState<ChecklistListScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    
    // Cargar checklists al inicializar
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(checklistProvider.notifier).loadChecklists();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final checklistState = ref.watch(checklistProvider);
    final stats = ref.watch(checklistStatsProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Checklists'),
        bottom: TabBar(
          controller: _tabController,
          tabs: [
            Tab(
              text: 'Todos',
              icon: Badge(
                label: Text('${stats['total']}'),
                child: const Icon(Icons.list),
              ),
            ),
            Tab(
              text: 'Pendientes',
              icon: Badge(
                label: Text('${stats['pending']}'),
                child: const Icon(Icons.pending_actions),
              ),
            ),
            Tab(
              text: 'En Progreso',
              icon: Badge(
                label: Text('${stats['inProgress']}'),
                child: const Icon(Icons.play_circle),
              ),
            ),
            Tab(
              text: 'Completados',
              icon: Badge(
                label: Text('${stats['completed']}'),
                child: const Icon(Icons.check_circle),
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () => _refreshChecklists(),
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: checklistState.loading
          ? const Center(child: CircularProgressIndicator())
          : checklistState.error != null
              ? _buildErrorState(checklistState.error!)
              : TabBarView(
                  controller: _tabController,
                  children: [
                    _buildChecklistList(checklistState.checklists),
                    _buildChecklistList(ref.watch(pendingChecklistsProvider)),
                    _buildChecklistList(ref.watch(inProgressChecklistsProvider)),
                    _buildChecklistList(checklistState.checklists
                        .where((c) => c.status == ChecklistStatus.completed)
                        .toList()),
                  ],
                ),
      floatingActionButton: FloatingActionButton(
        onPressed: _createNewChecklist,
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildErrorState(String error) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.error, size: 64, color: Colors.red[300]),
          const SizedBox(height: 16),
          Text(
            'Error al cargar checklists',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          Text(error),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: _refreshChecklists,
            child: const Text('Reintentar'),
          ),
        ],
      ),
    );
  }

  Widget _buildChecklistList(List<Checklist> checklists) {
    if (checklists.isEmpty) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.checklist, size: 64, color: Colors.grey),
            SizedBox(height: 16),
            Text(
              'No hay checklists disponibles',
              style: TextStyle(fontSize: 18, color: Colors.grey),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshChecklists,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: checklists.length,
        itemBuilder: (context, index) {
          final checklist = checklists[index];
          return _buildChecklistCard(checklist);
        },
      ),
    );
  }

  Widget _buildChecklistCard(Checklist checklist) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 2,
      child: InkWell(
        onTap: () => _openChecklist(checklist),
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header con título y estado
              Row(
                children: [
                  Expanded(
                    child: Text(
                      checklist.title,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  _buildStatusChip(checklist.status),
                ],
              ),

              const SizedBox(height: 8),

              // Descripción
              if (checklist.description.isNotEmpty)
                Text(
                  checklist.description,
                  style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: Colors.grey[600],
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),

              const SizedBox(height: 12),

              // Información adicional
              Row(
                children: [
                  Icon(Icons.category, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Text(
                    _getTypeLabel(checklist.type),
                    style: TextStyle(color: Colors.grey[600], fontSize: 12),
                  ),
                  const SizedBox(width: 16),
                  Icon(Icons.list_alt, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Text(
                    '${checklist.items.length} items',
                    style: TextStyle(color: Colors.grey[600], fontSize: 12),
                  ),
                ],
              ),

              const SizedBox(height: 8),

              // Barra de progreso
              if (checklist.status != ChecklistStatus.pending)
                Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Progreso',
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey[600],
                          ),
                        ),
                        Text(
                          '${(checklist.completionPercentage * 100).toInt()}%',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    LinearProgressIndicator(
                      value: checklist.completionPercentage,
                      backgroundColor: Colors.grey[300],
                      valueColor: AlwaysStoppedAnimation<Color>(
                        _getStatusColor(checklist.status),
                      ),
                    ),
                  ],
                ),

              const SizedBox(height: 8),

              // Fechas
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Creado: ${_formatDate(checklist.createdAt)}',
                    style: TextStyle(
                      fontSize: 11,
                      color: Colors.grey[500],
                    ),
                  ),
                  if (checklist.completedAt != null)
                    Text(
                      'Completado: ${_formatDate(checklist.completedAt!)}',
                      style: TextStyle(
                        fontSize: 11,
                        color: Colors.grey[500],
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatusChip(ChecklistStatus status) {
    Color color;
    String label;
    IconData icon;

    switch (status) {
      case ChecklistStatus.pending:
        color = Colors.orange;
        label = 'Pendiente';
        icon = Icons.pending_actions;
        break;
      case ChecklistStatus.inProgress:
        color = Colors.blue;
        label = 'En Progreso';
        icon = Icons.play_circle;
        break;
      case ChecklistStatus.completed:
        color = Colors.green;
        label = 'Completado';
        icon = Icons.check_circle;
        break;
      case ChecklistStatus.cancelled:
        color = Colors.grey;
        label = 'Cancelado';
        icon = Icons.cancel;
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: color),
          const SizedBox(width: 4),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: color,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(ChecklistStatus status) {
    switch (status) {
      case ChecklistStatus.pending:
        return Colors.orange;
      case ChecklistStatus.inProgress:
        return Colors.blue;
      case ChecklistStatus.completed:
        return Colors.green;
      case ChecklistStatus.cancelled:
        return Colors.grey;
    }
  }

  String _getTypeLabel(ChecklistType type) {
    switch (type) {
      case ChecklistType.inspeccion:
        return 'Inspección';
      case ChecklistType.mantenimiento:
        return 'Mantenimiento';
      case ChecklistType.calidad:
        return 'Calidad';
      case ChecklistType.seguridad:
        return 'Seguridad';
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  Future<void> _refreshChecklists() async {
    await ref.read(checklistProvider.notifier).loadChecklists();
  }

  void _openChecklist(Checklist checklist) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => ChecklistScreen(
          checklistId: checklist.id,
        ),
      ),
    ).then((result) {
      // Si el checklist fue completado, actualizar la lista
      if (result == true) {
        _refreshChecklists();
      }
    });
  }

  void _createNewChecklist() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Función de crear checklist en desarrollo'),
      ),
    );
  }
}