import 'package:flutter_dotenv/flutter_dotenv.dart';

class AppConfig {
  static String get apiBaseUrl => dotenv.env['API_BASE_URL'] ?? 'http://localhost:3001';
  static String? get fcmVapidKey => dotenv.env['FCM_VAPID_KEY'];
}