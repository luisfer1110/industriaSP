import 'package:dio/dio.dart';
import 'package:http_parser/http_parser.dart';
import 'package:logger/logger.dart';

import '../core/config/app_config.dart';
import '../core/utils/storage.dart';
import '../models/task.dart';
import '../models/report.dart';

class ApiService {
  late final Dio _dio;
  final _logger = Logger();

  ApiService() {
    _dio = Dio(
      BaseOptions(
        baseUrl: AppConfig.apiBaseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 20),
        headers: {
          'Content-Type': 'application/json',
        },
      ),
    );

    // Log de peticiones y respuestas para depuración
    _dio.interceptors.add(LogInterceptor(
      request: true,
      requestBody: true,
      responseBody: true,
    ));

    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await Storage.getToken();
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          _logger.i('[API] ${options.method} ${options.uri}');
          handler.next(options);
        },
        onError: (e, handler) {
          final status = e.response?.statusCode;
          final url = e.requestOptions.uri.toString();
          _logger.e('API Error: [$status] ${e.message} at ${e.requestOptions.method} $url', error: e, stackTrace: e.stackTrace);
          handler.next(e);
        },
      ),
    );
  }

  // Método GET genérico
  Future<Response<dynamic>> get(String path, {Map<String, dynamic>? queryParameters}) async {
    return _dio.get(path, queryParameters: queryParameters);
  }

  // Auth
  Future<String> login(String email, String password) async {
    final res = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });
    final token = res.data['access_token'] ?? res.data['token'] ?? '';
    if (token.isEmpty) throw Exception('Token inválido');
    await Storage.saveToken(token);
    return token;
  }

  // Tareas asignadas
  Future<List<Task>> getAssignedTasks() async {
    final res = await _dio.get('/tareas/asignadas');
    final List data = res.data is List ? res.data : (res.data['items'] ?? []);
    return data.map((j) => Task.fromJson(j)).toList();
  }

  // Enviar reporte
  Future<void> submitReport(Report report) async {
    final formData = FormData.fromMap(report.toJson());
    if (report.imagePath != null && report.imagePath!.isNotEmpty) {
      final fileName = report.imagePath!.split('/').last;
      formData.files.add(
        MapEntry(
          'imagen',
          await MultipartFile.fromFile(
            report.imagePath!,
            filename: fileName,
            contentType: MediaType('image', 'jpeg'),
          ),
        ),
      );
    }
    await _dio.post('/reportes', data: formData);
  }
}