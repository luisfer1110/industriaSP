import 'dart:async';
import 'package:flutter/services.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:vibration/vibration.dart';
import '../models/equipment.dart';
import 'api_service.dart';

class QRScannerService {
  static final QRScannerService _instance = QRScannerService._internal();
  factory QRScannerService() => _instance;
  QRScannerService._internal();

  final ApiService _apiService = ApiService();
  MobileScannerController? _controller;
  StreamSubscription<BarcodeCapture>? _subscription;

  /// Inicializa el controlador del scanner
  Future<MobileScannerController> initializeController() async {
    await _requestCameraPermission();
    
    _controller = MobileScannerController(
      detectionSpeed: DetectionSpeed.noDuplicates,
      facing: CameraFacing.back,
      torchEnabled: false,
    );

    return _controller!;
  }

  /// Solicita permisos de cámara
  Future<bool> _requestCameraPermission() async {
    final status = await Permission.camera.request();
    return status == PermissionStatus.granted;
  }

  /// Escanea un código QR y devuelve la información del equipo
  Future<Equipment?> scanEquipmentQR() async {
    try {
      if (_controller == null) {
        await initializeController();
      }

      final completer = Completer<Equipment?>();
      
      _subscription = _controller!.barcodes.listen((BarcodeCapture capture) async {
        final List<Barcode> barcodes = capture.barcodes;
        
        for (final barcode in barcodes) {
          final String? code = barcode.rawValue;
          
          if (code != null && code.isNotEmpty) {
            // Feedback háptico al detectar código
            await _provideFeedback();
            
            // Buscar equipo por código
            final equipment = await _getEquipmentByCode(code);
            
            if (!completer.isCompleted) {
              completer.complete(equipment);
            }
            break;
          }
        }
      });

      return await completer.future;
    } catch (e) {
      throw QRScannerException('Error al escanear código QR: $e');
    }
  }

  /// Busca un equipo por su código QR (público)
  Future<Equipment?> getEquipmentByCode(String code) async {
    return _getEquipmentByCode(code);
  }

  /// Busca un equipo por su código QR (interno)
  Future<Equipment?> _getEquipmentByCode(String code) async {
    try {
      final response = await _apiService.get('/equipos/codigo/$code');
      
      if (response.statusCode == 200) {
        return Equipment.fromJson(response.data);
      }
      
      return null;
    } catch (e) {
      // Si no se encuentra el equipo, devolver null
      return null;
    }
  }

  /// Proporciona feedback háptico y sonoro
  Future<void> _provideFeedback() async {
    try {
      // Vibración
      if (await Vibration.hasVibrator() ?? false) {
        Vibration.vibrate(duration: 100);
      }
      
      // Sonido del sistema
      SystemSound.play(SystemSoundType.click);
    } catch (e) {
      // Ignorar errores de feedback
    }
  }

  /// Controla la linterna
  Future<void> toggleTorch() async {
    if (_controller != null) {
      await _controller!.toggleTorch();
    }
  }

  /// Cambia entre cámara frontal y trasera
  Future<void> switchCamera() async {
    if (_controller != null) {
      await _controller!.switchCamera();
    }
  }

  /// Pausa el scanner
  Future<void> pauseScanner() async {
    if (_controller != null) {
      await _controller!.stop();
    }
  }

  /// Reanuda el scanner
  Future<void> resumeScanner() async {
    if (_controller != null) {
      await _controller!.start();
    }
  }

  /// Libera recursos
  void dispose() {
    _subscription?.cancel();
    _controller?.dispose();
    _controller = null;
  }

  /// Verifica si el dispositivo tiene cámara
  Future<bool> hasCameraSupport() async {
    try {
      // Intentar inicializar el controlador; si falla, no hay soporte
      if (_controller == null) {
        await initializeController();
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  /// Valida formato de código QR para equipos
  bool isValidEquipmentCode(String code) {
    // Formato esperado: EQ-XXXX-YYYY (ejemplo: EQ-MEZC-001)
    final regex = RegExp(r'^EQ-[A-Z]{4}-\d{3}$');
    return regex.hasMatch(code);
  }

  /// Genera código QR para un equipo (para uso administrativo)
  String generateEquipmentQRCode(Equipment equipment) {
    return 'EQ-${equipment.type.toUpperCase().substring(0, 4)}-${equipment.id.padLeft(3, '0')}';
  }
}

/// Excepción personalizada para errores del scanner QR
class QRScannerException implements Exception {
  final String message;
  
  const QRScannerException(this.message);
  
  @override
  String toString() => 'QRScannerException: $message';
}

/// Resultado del escaneo QR
class QRScanResult {
  final String code;
  final Equipment? equipment;
  final DateTime scannedAt;
  final bool isValid;

  const QRScanResult({
    required this.code,
    this.equipment,
    required this.scannedAt,
    required this.isValid,
  });

  factory QRScanResult.success(String code, Equipment equipment) {
    return QRScanResult(
      code: code,
      equipment: equipment,
      scannedAt: DateTime.now(),
      isValid: true,
    );
  }

  factory QRScanResult.invalid(String code) {
    return QRScanResult(
      code: code,
      equipment: null,
      scannedAt: DateTime.now(),
      isValid: false,
    );
  }
}