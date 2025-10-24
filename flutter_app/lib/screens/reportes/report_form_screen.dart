import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import '../../services/api_service.dart';
import '../../models/report.dart';
import '../../providers/api_provider.dart';
import '../../providers/report_sync_provider.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;

class ReportFormScreen extends ConsumerStatefulWidget {
  final int taskId;
  const ReportFormScreen({super.key, required this.taskId});

  @override
  ConsumerState<ReportFormScreen> createState() => _ReportFormScreenState();
}

class _ReportFormScreenState extends ConsumerState<ReportFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _comentarioCtrl = TextEditingController();
  double _porcentaje = 0;
  XFile? _image;
  bool _sending = false;
  late stt.SpeechToText _speech;
  bool _speechAvailable = false;
  bool _listening = false;

  @override
  void initState() {
    super.initState();
    _speech = stt.SpeechToText();
    _initSpeech();
  }

  Future<void> _initSpeech() async {
    try {
      final available = await _speech.initialize(
        onStatus: (status) {
          if (mounted) setState(() => _listening = status == 'listening');
        },
        onError: (err) {},
      );
      if (mounted) setState(() => _speechAvailable = available);
    } catch (_) {
      if (mounted) setState(() => _speechAvailable = false);
    }
  }

  Future<void> _toggleListen() async {
    if (!_speechAvailable) return;
    if (_listening) {
      await _speech.stop();
      setState(() => _listening = false);
      return;
    }
    await _speech.listen(onResult: (res) {
      final recognized = res.recognizedWords;
      if (recognized.isNotEmpty) {
        final existing = _comentarioCtrl.text;
        _comentarioCtrl.text = existing.isEmpty ? recognized : '$existing ${recognized}';
        _comentarioCtrl.selection = TextSelection.fromPosition(
          TextPosition(offset: _comentarioCtrl.text.length),
        );
      }
    });
    setState(() => _listening = true);
  }

  @override
  Widget build(BuildContext context) {
    final api = ref.watch(apiServiceProvider);
    final sync = ref.watch(reportSyncProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Reporte de avance')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TextFormField(
                controller: _comentarioCtrl,
                maxLines: 3,
                decoration: const InputDecoration(labelText: 'Comentario'),
                validator: (v) => v == null || v.isEmpty ? 'Comentario requerido' : null,
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  ElevatedButton.icon(
                    onPressed: _speechAvailable ? _toggleListen : null,
                    icon: Icon(_listening ? Icons.mic_off : Icons.mic),
                    label: Text(_listening ? 'Detener dictado' : 'Dictado por voz'),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  const Text('Progreso:'),
                  Expanded(
                    child: Slider(
                      value: _porcentaje,
                      min: 0,
                      max: 100,
                      divisions: 20,
                      label: '${_porcentaje.round()}%',
                      onChanged: (v) => setState(() => _porcentaje = v),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  ElevatedButton.icon(
                    onPressed: () async {
                      final picker = ImagePicker();
                      final picked = await picker.pickImage(source: ImageSource.camera);
                      setState(() => _image = picked);
                    },
                    icon: const Icon(Icons.camera_alt),
                    label: const Text('Tomar foto'),
                  ),
                  const SizedBox(width: 12),
                  ElevatedButton.icon(
                    onPressed: () async {
                      final picker = ImagePicker();
                      final picked = await picker.pickImage(source: ImageSource.gallery);
                      setState(() => _image = picked);
                    },
                    icon: const Icon(Icons.photo_library),
                    label: const Text('Galería'),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (_image != null) Image.network(_image!.path, height: 180, fit: BoxFit.cover),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: _sending
                    ? null
                    : () async {
                        if (_formKey.currentState!.validate()) {
                          setState(() => _sending = true);
                          try {
                            final report = Report(
                              taskId: widget.taskId,
                              comentario: _comentarioCtrl.text.trim(),
                              porcentaje: _porcentaje.round(),
                              imagePath: _image?.path,
                            );
                            final sent = await sync.submitOrQueueReport(report);
                            if (!mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(content: Text(sent ? 'Reporte enviado' : 'Sin conexión: guardado para sincronizar')),
                            );
                            Navigator.of(context).pop();
                          } catch (e) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(content: Text('Error: $e')),
                            );
                          } finally {
                            setState(() => _sending = false);
                          }
                        }
                      },
                child: _sending
                    ? const SizedBox(height: 24, width: 24, child: CircularProgressIndicator(strokeWidth: 2))
                    : const Text('Enviar'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}