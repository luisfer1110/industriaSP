class User {
  final int id;
  final String name;
  final String email;
  final String role;

  User({required this.id, required this.name, required this.email, required this.role});

  factory User.fromJson(Map<String, dynamic> json) => User(
        id: json['id'] is int ? json['id'] : int.tryParse('${json['id']}') ?? 0,
        name: json['name'] ?? json['nombre'] ?? '',
        email: json['email'] ?? '',
        role: json['role'] ?? json['rol'] ?? 'worker',
      );
}