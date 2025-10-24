import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import '../models/app_notification.dart';

class NotificationsNotifier extends Notifier<List<AppNotification>> {
  @override
  List<AppNotification> build() {
    // Evitar configurar listener en web sin Firebase configurado
    if (!kIsWeb) {
      FirebaseMessaging.onMessage.listen((RemoteMessage message) {
        final n = message.notification;
        final appN = AppNotification(
          title: n?.title,
          body: n?.body,
          data: message.data,
        );
        state = [appN, ...state];
      });
    }
    return const [];
  }
}

final notificationsProvider = NotifierProvider<NotificationsNotifier, List<AppNotification>>(NotificationsNotifier.new);