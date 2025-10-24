class Equipment {
  final String id;
  final String name;
  final String code;
  final String type;
  final String location;
  final EquipmentStatus status;
  final DateTime lastMaintenance;
  final DateTime nextMaintenance;
  final String? description;
  final List<String> tags;

  const Equipment({
    required this.id,
    required this.name,
    required this.code,
    required this.type,
    required this.location,
    required this.status,
    required this.lastMaintenance,
    required this.nextMaintenance,
    this.description,
    this.tags = const [],
  });

  factory Equipment.fromJson(Map<String, dynamic> json) {
    return Equipment(
      id: json['id']?.toString() ?? '',
      name: json['name'] ?? '',
      code: json['code'] ?? '',
      type: json['type'] ?? '',
      location: json['location'] ?? '',
      status: EquipmentStatus.fromString(json['status'] ?? 'operativo'),
      lastMaintenance: DateTime.tryParse(json['lastMaintenance'] ?? '') ?? DateTime.now(),
      nextMaintenance: DateTime.tryParse(json['nextMaintenance'] ?? '') ?? DateTime.now(),
      description: json['description'],
      tags: List<String>.from(json['tags'] ?? []),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'code': code,
      'type': type,
      'location': location,
      'status': status.value,
      'lastMaintenance': lastMaintenance.toIso8601String(),
      'nextMaintenance': nextMaintenance.toIso8601String(),
      'description': description,
      'tags': tags,
    };
  }

  Equipment copyWith({
    String? id,
    String? name,
    String? code,
    String? type,
    String? location,
    EquipmentStatus? status,
    DateTime? lastMaintenance,
    DateTime? nextMaintenance,
    String? description,
    List<String>? tags,
  }) {
    return Equipment(
      id: id ?? this.id,
      name: name ?? this.name,
      code: code ?? this.code,
      type: type ?? this.type,
      location: location ?? this.location,
      status: status ?? this.status,
      lastMaintenance: lastMaintenance ?? this.lastMaintenance,
      nextMaintenance: nextMaintenance ?? this.nextMaintenance,
      description: description ?? this.description,
      tags: tags ?? this.tags,
    );
  }

  bool get needsMaintenance {
    return DateTime.now().isAfter(nextMaintenance);
  }

  bool get isOperational {
    return status == EquipmentStatus.operativo;
  }
}

enum EquipmentStatus {
  operativo('operativo'),
  mantenimiento('mantenimiento'),
  averiado('averiado'),
  fuera_servicio('fuera_servicio');

  const EquipmentStatus(this.value);
  final String value;

  static EquipmentStatus fromString(String value) {
    return EquipmentStatus.values.firstWhere(
      (status) => status.value == value,
      orElse: () => EquipmentStatus.operativo,
    );
  }

  String get displayName {
    switch (this) {
      case EquipmentStatus.operativo:
        return 'Operativo';
      case EquipmentStatus.mantenimiento:
        return 'En Mantenimiento';
      case EquipmentStatus.averiado:
        return 'Averiado';
      case EquipmentStatus.fuera_servicio:
        return 'Fuera de Servicio';
    }
  }
}