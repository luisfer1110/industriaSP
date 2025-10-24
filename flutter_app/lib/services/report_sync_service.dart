import 'dart:convert';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/report.dart';
import 'api_service.dart';

class ReportSyncService {
  static const String _pendingKey = 'pending_reports';

  // Intenta enviar; si falla por conectividad u otro error, guarda en cola local
  Future<bool> submitOrQueue(ApiService api, Report report) async {
    try {
      final online = await _isOnline();
      if (!online) {
        await _queue(report);
        return false; // guardado offline
      }
      await api.submitReport(report);
      return true; // enviado OK
    } catch (_) {
      await _queue(report);
      return false; // guardado offline
    }
  }

  Future<void> _queue(Report report) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_pendingKey);
    final List<dynamic> list = raw != null ? json.decode(raw) as List<dynamic> : <dynamic>[];
    list.add({
      'report': {
        'tareaId': report.taskId,
        'comentario': report.comentario,
        'porcentaje': report.porcentaje,
      },
      'imagePath': report.imagePath,
      'queuedAt': DateTime.now().toIso8601String(),
    });
    await prefs.setString(_pendingKey, json.encode(list));
  }

  Future<int> pendingCount() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_pendingKey);
    if (raw == null) return 0;
    final List<dynamic> list = json.decode(raw) as List<dynamic>;
    return list.length;
  }

  Future<void> syncPending(ApiService api) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_pendingKey);
    if (raw == null) return;
    final List<dynamic> list = json.decode(raw) as List<dynamic>;
    if (list.isEmpty) return;

    final remaining = <dynamic>[];
    for (final item in list) {
      try {
        final Map<String, dynamic> data = Map<String, dynamic>.from(item as Map);
        final Map<String, dynamic> r = Map<String, dynamic>.from(data['report'] as Map);
        final report = Report(
          taskId: r['tareaId'] as int,
          comentario: r['comentario'] as String,
          porcentaje: r['porcentaje'] as int,
          imagePath: data['imagePath'] as String?,
        );
        await api.submitReport(report);
        // enviado OK, no lo agregamos a remaining
      } catch (_) {
        // si falla, mantener en cola
        remaining.add(item);
      }
    }

    if (remaining.isEmpty) {
      await prefs.remove(_pendingKey);
    } else {
      await prefs.setString(_pendingKey, json.encode(remaining));
    }
  }

  Future<bool> _isOnline() async {
    final connectivity = await Connectivity().checkConnectivity();
    return connectivity != ConnectivityResult.none;
  }
}