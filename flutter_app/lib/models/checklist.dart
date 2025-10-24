class Checklist {
  final String id;
  final String title;
  final String description;
  final String equipmentId;
  final ChecklistType type;
  final List<ChecklistItem> items;
  final DateTime createdAt;
  final DateTime? completedAt;
  final String? assignedTo;
  final ChecklistStatus status;

  const Checklist({
    required this.id,
    required this.title,
    required this.description,
    required this.equipmentId,
    required this.type,
    required this.items,
    required this.createdAt,
    this.completedAt,
    this.assignedTo,
    this.status = ChecklistStatus.pending,
  });

  factory Checklist.fromJson(Map<String, dynamic> json) {
    return Checklist(
      id: json['id']?.toString() ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      equipmentId: json['equipmentId'] ?? '',
      type: ChecklistType.fromString(json['type'] ?? 'mantenimiento'),
      items: (json['items'] as List<dynamic>?)
          ?.map((item) => ChecklistItem.fromJson(item))
          .toList() ?? [],
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      completedAt: json['completedAt'] != null 
          ? DateTime.tryParse(json['completedAt']) 
          : null,
      assignedTo: json['assignedTo'],
      status: ChecklistStatus.fromString(json['status'] ?? 'pending'),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'equipmentId': equipmentId,
      'type': type.value,
      'items': items.map((item) => item.toJson()).toList(),
      'createdAt': createdAt.toIso8601String(),
      'completedAt': completedAt?.toIso8601String(),
      'assignedTo': assignedTo,
      'status': status.value,
    };
  }

  double get completionPercentage {
    if (items.isEmpty) return 0.0;
    final completedItems = items.where((item) => item.isCompleted).length;
    return completedItems / items.length;
  }

  bool get isCompleted {
    return items.isNotEmpty && items.every((item) => item.isCompleted);
  }

  int get completedItemsCount {
    return items.where((item) => item.isCompleted).length;
  }

  Checklist copyWith({
    String? id,
    String? title,
    String? description,
    String? equipmentId,
    ChecklistType? type,
    List<ChecklistItem>? items,
    DateTime? createdAt,
    DateTime? completedAt,
    String? assignedTo,
    ChecklistStatus? status,
  }) {
    return Checklist(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      equipmentId: equipmentId ?? this.equipmentId,
      type: type ?? this.type,
      items: items ?? this.items,
      createdAt: createdAt ?? this.createdAt,
      completedAt: completedAt ?? this.completedAt,
      assignedTo: assignedTo ?? this.assignedTo,
      status: status ?? this.status,
    );
  }
}

class ChecklistItem {
  final String id;
  final String title;
  final String description;
  final ChecklistItemType type;
  final bool isRequired;
  final bool isCompleted;
  final String? value;
  final String? notes;
  final DateTime? completedAt;
  final List<String>? options; // Para items de selección múltiple
  final String? validationRule;

  const ChecklistItem({
    required this.id,
    required this.title,
    required this.description,
    required this.type,
    this.isRequired = false,
    this.isCompleted = false,
    this.value,
    this.notes,
    this.completedAt,
    this.options,
    this.validationRule,
  });

  factory ChecklistItem.fromJson(Map<String, dynamic> json) {
    return ChecklistItem(
      id: json['id']?.toString() ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      type: ChecklistItemType.fromString(json['type'] ?? 'checkbox'),
      isRequired: json['isRequired'] ?? false,
      isCompleted: json['isCompleted'] ?? false,
      value: json['value'],
      notes: json['notes'],
      completedAt: json['completedAt'] != null 
          ? DateTime.tryParse(json['completedAt']) 
          : null,
      options: json['options'] != null 
          ? List<String>.from(json['options']) 
          : null,
      validationRule: json['validationRule'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'type': type.value,
      'isRequired': isRequired,
      'isCompleted': isCompleted,
      'value': value,
      'notes': notes,
      'completedAt': completedAt?.toIso8601String(),
      'options': options,
      'validationRule': validationRule,
    };
  }

  ChecklistItem copyWith({
    String? id,
    String? title,
    String? description,
    ChecklistItemType? type,
    bool? isRequired,
    bool? isCompleted,
    String? value,
    String? notes,
    DateTime? completedAt,
    List<String>? options,
    String? validationRule,
  }) {
    return ChecklistItem(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      type: type ?? this.type,
      isRequired: isRequired ?? this.isRequired,
      isCompleted: isCompleted ?? this.isCompleted,
      value: value ?? this.value,
      notes: notes ?? this.notes,
      completedAt: completedAt ?? this.completedAt,
      options: options ?? this.options,
      validationRule: validationRule ?? this.validationRule,
    );
  }
}

enum ChecklistType {
  mantenimiento('mantenimiento'),
  inspeccion('inspeccion'),
  seguridad('seguridad'),
  calidad('calidad');

  const ChecklistType(this.value);
  final String value;

  static ChecklistType fromString(String value) {
    return ChecklistType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => ChecklistType.mantenimiento,
    );
  }

  String get displayName {
    switch (this) {
      case ChecklistType.mantenimiento:
        return 'Mantenimiento';
      case ChecklistType.inspeccion:
        return 'Inspección';
      case ChecklistType.seguridad:
        return 'Seguridad';
      case ChecklistType.calidad:
        return 'Control de Calidad';
    }
  }
}

enum ChecklistItemType {
  checkbox('checkbox'),
  text('text'),
  number('number'),
  select('select'),
  multiSelect('multi_select'),
  photo('photo'),
  signature('signature');

  const ChecklistItemType(this.value);
  final String value;

  static ChecklistItemType fromString(String value) {
    return ChecklistItemType.values.firstWhere(
      (type) => type.value == value,
      orElse: () => ChecklistItemType.checkbox,
    );
  }

  String get displayName {
    switch (this) {
      case ChecklistItemType.checkbox:
        return 'Verificación';
      case ChecklistItemType.text:
        return 'Texto';
      case ChecklistItemType.number:
        return 'Número';
      case ChecklistItemType.select:
        return 'Selección';
      case ChecklistItemType.multiSelect:
        return 'Selección Múltiple';
      case ChecklistItemType.photo:
        return 'Fotografía';
      case ChecklistItemType.signature:
        return 'Firma';
    }
  }
}

enum ChecklistStatus {
  pending('pending'),
  inProgress('in_progress'),
  completed('completed'),
  cancelled('cancelled');

  const ChecklistStatus(this.value);
  final String value;

  static ChecklistStatus fromString(String value) {
    return ChecklistStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => ChecklistStatus.pending,
    );
  }

  String get displayName {
    switch (this) {
      case ChecklistStatus.pending:
        return 'Pendiente';
      case ChecklistStatus.inProgress:
        return 'En Progreso';
      case ChecklistStatus.completed:
        return 'Completado';
      case ChecklistStatus.cancelled:
        return 'Cancelado';
    }
  }
}