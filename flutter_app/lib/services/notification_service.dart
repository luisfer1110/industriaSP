import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

class NotificationService {
  NotificationService._();
  static final NotificationService instance = NotificationService._();

  final FlutterLocalNotificationsPlugin _local = FlutterLocalNotificationsPlugin();
  static const AndroidInitializationSettings _androidInit = AndroidInitializationSettings('@mipmap/ic_launcher');
  static const DarwinInitializationSettings _iosInit = DarwinInitializationSettings();

  static const AndroidNotificationChannel _androidChannel = AndroidNotificationChannel(
    'high_importance_channel',
    'High Importance Notifications',
    description: 'Used for important notifications.',
    importance: Importance.max,
  );

  Future<void> init() async {
    // Para Web, dejamos la inicialización pendiente hasta configurar Firebase (flutterfire configure).
    if (kIsWeb) {
      debugPrint('[NotificationService] Web: inicialización diferida (requiere opciones de Firebase y service worker).');
      return;
    }

    try {
      await Firebase.initializeApp();
    } catch (e) {
      // Si no hay google-services.json/GoogleService-Info.plist configurados, evitamos romper la app.
      debugPrint('[NotificationService] Firebase.initializeApp falló: $e');
      return;
    }

    // Solicitar permisos (iOS principalmente)
    await FirebaseMessaging.instance.requestPermission(
      alert: true,
      badge: true,
      sound: true,
      provisional: false,
    );

    // Inicializar notificaciones locales
    const InitializationSettings initSettings = InitializationSettings(android: _androidInit, iOS: _iosInit);
    await _local.initialize(initSettings);

    // Crear canal en Android
    await _local
        .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
        ?.createNotificationChannel(_androidChannel);

    // Mensajes en foreground
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      final notification = message.notification;
      final android = notification?.android;

      if (notification != null) {
        _local.show(
          notification.hashCode,
          notification.title,
          notification.body,
          NotificationDetails(
            android: AndroidNotificationDetails(
              _androidChannel.id,
              _androidChannel.name,
              channelDescription: _androidChannel.description,
              importance: Importance.max,
              priority: Priority.high,
              icon: android?.smallIcon ?? '@mipmap/ic_launcher',
            ),
            iOS: const DarwinNotificationDetails(),
          ),
          payload: message.data.toString(),
        );
      }
    });

    // Mensajes en background (Android)
    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

    // Obtener token (útil para pruebas)
    try {
      final token = await FirebaseMessaging.instance.getToken();
      debugPrint('[NotificationService] FCM token: $token');
    } catch (_) {}
  }
}

@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  try {
    await Firebase.initializeApp();
  } catch (_) {}
}