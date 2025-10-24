import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../models/task.dart';
import '../services/api_service.dart';
import 'api_provider.dart';

class TaskState {
  final List<Task> tasks;
  final bool loading;
  final String? error;

  const TaskState({this.tasks = const [], this.loading = false, this.error});

  TaskState copyWith({List<Task>? tasks, bool? loading, String? error}) =>
      TaskState(tasks: tasks ?? this.tasks, loading: loading ?? this.loading, error: error);
}

class TaskNotifier extends Notifier<TaskState> {
  late final ApiService _api;

  @override
  TaskState build() {
    _api = ref.read(apiServiceProvider);
    return const TaskState();
  }

  Future<void> fetchAssigned() async {
    try {
      state = state.copyWith(loading: true, error: null);
      final items = await _api.getAssignedTasks();
      state = state.copyWith(tasks: items, loading: false);
    } catch (e) {
      String message = e.toString();
      if (e is DioException) {
        final status = e.response?.statusCode;
        final url = e.requestOptions.uri.toString();
        message = '[$status] ${e.message} -> ${e.requestOptions.method} $url';
      }
      state = state.copyWith(loading: false, error: message);
    }
  }
}

final taskProvider = NotifierProvider<TaskNotifier, TaskState>(TaskNotifier.new);