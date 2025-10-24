import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../services/api_service.dart';
import 'api_provider.dart';
import '../services/report_sync_service.dart';

final reportSyncProvider = Provider<ReportSyncController>((ref) {
  final api = ref.read(apiServiceProvider);
  final controller = ReportSyncController(api);
  controller._start(ref);
  ref.onDispose(controller._dispose);
  return controller;
});

class ReportSyncController {
  final ApiService _api;
  final ReportSyncService _service = ReportSyncService();
  StreamSubscription<List<ConnectivityResult>>? _sub;

  ReportSyncController(this._api);

  void _start(Ref ref) {
    _sub = Connectivity().onConnectivityChanged.listen((results) async {
      // Si hay al menos una conexión disponible, intentar sincronizar
      final hasConnection = results.any((r) => r != ConnectivityResult.none);
      if (hasConnection) {
        await _service.syncPending(_api);
      }
    });
  }

  void _dispose() {
    _sub?.cancel();
  }

  // API pública
  Future<bool> submitOrQueueReport(Report report) async {
    return _service.submitOrQueue(_api, report);
  }

  Future<int> pendingCount() => _service.pendingCount();
  Future<void> syncNow() => _service.syncPending(_api);
}