import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/api_service.dart';
import '../core/utils/storage.dart';
import 'api_provider.dart';

class AuthState {
  final String? token;
  final bool loading;
  final String? error;

  const AuthState({this.token, this.loading = false, this.error});

  AuthState copyWith({String? token, bool? loading, String? error}) =>
      AuthState(token: token ?? this.token, loading: loading ?? this.loading, error: error);
}

class AuthNotifier extends Notifier<AuthState> {
  late final ApiService _api;

  @override
  AuthState build() {
    _api = ref.read(apiServiceProvider);
    return const AuthState();
  }

  Future<void> loadToken() async {
    final t = await Storage.getToken();
    state = state.copyWith(token: t);
  }

  Future<void> login(String email, String password) async {
    try {
      state = state.copyWith(loading: true, error: null);
      final t = await _api.login(email, password);
      state = state.copyWith(token: t, loading: false);
    } catch (e) {
      state = state.copyWith(loading: false, error: e.toString());
    }
  }

  Future<void> logout() async {
    await Storage.clearToken();
    state = const AuthState(token: null);
  }
}

final authProvider = NotifierProvider<AuthNotifier, AuthState>(AuthNotifier.new);