import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/checklist.dart';
import 'api_provider.dart';
import '../services/api_service.dart';

class ChecklistState {
  final List<Checklist> checklists;
  final Checklist? currentChecklist;
  final bool loading;
  final String? error;

  ChecklistState({
    this.checklists = const [],
    this.currentChecklist,
    this.loading = false,
    this.error,
  });

  ChecklistState copyWith({
    List<Checklist>? checklists,
    Checklist? currentChecklist,
    bool? loading,
    String? error,
  }) {
    return ChecklistState(
      checklists: checklists ?? this.checklists,
      currentChecklist: currentChecklist ?? this.currentChecklist,
      loading: loading ?? this.loading,
      error: error ?? this.error,
    );
  }
}

class ChecklistNotifier extends Notifier<ChecklistState> {
  late final ApiService _apiService;

  @override
  ChecklistState build() {
    _apiService = ref.read(apiServiceProvider);
    return ChecklistState();
  }

  Future<void> loadChecklists() async {
    state = state.copyWith(loading: true, error: null);
    
    try {
      // Simulamos datos de checklist por ahora
      final mockChecklists = _generateMockChecklists();
      state = state.copyWith(
        checklists: mockChecklists,
        loading: false,
      );
    } catch (e) {
      state = state.copyWith(
        loading: false,
        error: e.toString(),
      );
    }
  }

  Future<void> loadChecklist(String checklistId) async {
    state = state.copyWith(loading: true, error: null);
    
    try {
      // Por ahora, buscar en los checklists mock
      final checklist = _generateMockChecklists()
          .firstWhere((c) => c.id == checklistId);
      
      state = state.copyWith(
        currentChecklist: checklist,
        loading: false,
      );
    } catch (e) {
      state = state.copyWith(
        loading: false,
        error: 'Checklist no encontrado',
      );
    }
  }

  Future<void> submitChecklist(String checklistId, Map<String, dynamic> responses) async {
    try {
      // Simular envío al backend
      await Future.delayed(const Duration(seconds: 2));
      
      // Actualizar el checklist como completado
      if (state.currentChecklist != null) {
        final updatedChecklist = state.currentChecklist!.copyWith(
          status: ChecklistStatus.completed,
          completedAt: DateTime.now(),
        );
        
        state = state.copyWith(currentChecklist: updatedChecklist);
      }
    } catch (e) {
      throw Exception('Error al enviar checklist: $e');
    }
  }

  Future<void> createChecklist(Checklist checklist) async {
    state = state.copyWith(loading: true, error: null);
    
    try {
      // Simular creación en el backend
      await Future.delayed(const Duration(seconds: 1));
      
      final updatedChecklists = [...state.checklists, checklist];
      state = state.copyWith(
        checklists: updatedChecklists,
        loading: false,
      );
    } catch (e) {
      state = state.copyWith(
        loading: false,
        error: e.toString(),
      );
    }
  }

  List<Checklist> _generateMockChecklists() {
    return [
      Checklist(
        id: 'checklist_1',
        title: 'Inspección Diaria de Mezcladora',
        description: 'Verificación rutinaria de la mezcladora industrial',
        equipmentId: 'equip_001',
        type: ChecklistType.inspeccion,
        items: [
          ChecklistItem(
            id: 'item_1',
            title: 'Verificar nivel de aceite',
            description: 'Comprobar que el nivel de aceite esté entre MIN y MAX',
            type: ChecklistItemType.checkbox,
            isRequired: true,
          ),
          ChecklistItem(
            id: 'item_2',
            title: 'Temperatura de operación',
            description: 'Registrar la temperatura actual del motor',
            type: ChecklistItemType.number,
            isRequired: true,
          ),
          ChecklistItem(
            id: 'item_3',
            title: 'Estado visual general',
            description: 'Seleccionar el estado visual del equipo',
            type: ChecklistItemType.select,
            isRequired: true,
            options: ['Excelente', 'Bueno', 'Regular', 'Malo'],
          ),
          ChecklistItem(
            id: 'item_4',
            title: 'Fotografía del equipo',
            description: 'Tomar una foto del estado actual',
            type: ChecklistItemType.photo,
            isRequired: false,
          ),
        ],
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
        assignedTo: 'user_123',
        status: ChecklistStatus.pending,
      ),
      Checklist(
        id: 'checklist_2',
        title: 'Mantenimiento Semanal Horno',
        description: 'Rutina de mantenimiento preventivo del horno industrial',
        equipmentId: 'equip_002',
        type: ChecklistType.mantenimiento,
        items: [
          ChecklistItem(
            id: 'item_5',
            title: 'Limpieza de filtros',
            description: 'Limpiar y verificar estado de filtros de aire',
            type: ChecklistItemType.checkbox,
            isRequired: true,
          ),
          ChecklistItem(
            id: 'item_6',
            title: 'Calibración de temperatura',
            description: 'Verificar precisión del termostato',
            type: ChecklistItemType.text,
            isRequired: true,
          ),
          ChecklistItem(
            id: 'item_7',
            title: 'Componentes revisados',
            description: 'Marcar todos los componentes que fueron revisados',
            type: ChecklistItemType.multiSelect,
            isRequired: true,
            options: ['Resistencias', 'Ventiladores', 'Sensores', 'Válvulas', 'Conexiones'],
          ),
          ChecklistItem(
            id: 'item_8',
            title: 'Firma del técnico',
            description: 'Firma digital del técnico responsable',
            type: ChecklistItemType.signature,
            isRequired: true,
          ),
        ],
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
        assignedTo: 'user_456',
        status: ChecklistStatus.inProgress,
      ),
      Checklist(
        id: 'checklist_3',
        title: 'Control de Calidad Producto Final',
        description: 'Verificación de calidad antes del empaque',
        equipmentId: 'equip_003',
        type: ChecklistType.calidad,
        items: [
          ChecklistItem(
            id: 'item_9',
            title: 'Peso del producto',
            description: 'Registrar el peso en gramos',
            type: ChecklistItemType.number,
            isRequired: true,
          ),
          ChecklistItem(
            id: 'item_10',
            title: 'Apariencia visual',
            description: 'Evaluar la apariencia del producto',
            type: ChecklistItemType.select,
            isRequired: true,
            options: ['Perfecto', 'Aceptable', 'Defectuoso'],
          ),
          ChecklistItem(
            id: 'item_11',
            title: 'Documentación fotográfica',
            description: 'Fotografías del lote para registro',
            type: ChecklistItemType.photo,
            isRequired: true,
          ),
        ],
        createdAt: DateTime.now().subtract(const Duration(hours: 6)),
        assignedTo: 'user_789',
        status: ChecklistStatus.completed,
        completedAt: DateTime.now().subtract(const Duration(hours: 4)),
      ),
    ];
  }
}

final checklistProvider = NotifierProvider<ChecklistNotifier, ChecklistState>(ChecklistNotifier.new);

// Provider para obtener checklists por tipo
final checklistsByTypeProvider = Provider.family<List<Checklist>, ChecklistType>((ref, type) {
  final checklists = ref.watch(checklistProvider).checklists;
  return checklists.where((checklist) => checklist.type == type).toList();
});

// Provider para obtener checklists pendientes
final pendingChecklistsProvider = Provider<List<Checklist>>((ref) {
  final checklists = ref.watch(checklistProvider).checklists;
  return checklists.where((checklist) => checklist.status == ChecklistStatus.pending).toList();
});

// Provider para obtener checklists en progreso
final inProgressChecklistsProvider = Provider<List<Checklist>>((ref) {
  final checklists = ref.watch(checklistProvider).checklists;
  return checklists.where((checklist) => checklist.status == ChecklistStatus.inProgress).toList();
});

// Provider para estadísticas de checklists
final checklistStatsProvider = Provider<Map<String, int>>((ref) {
  final checklists = ref.watch(checklistProvider).checklists;
  
  return {
    'total': checklists.length,
    'pending': checklists.where((c) => c.status == ChecklistStatus.pending).length,
    'inProgress': checklists.where((c) => c.status == ChecklistStatus.inProgress).length,
    'completed': checklists.where((c) => c.status == ChecklistStatus.completed).length,
  };
});