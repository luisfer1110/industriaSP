import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import '../models/checklist.dart';
import '../models/equipment.dart';
import '../providers/checklist_provider.dart';
import '../widgets/equipment_info_card.dart';

class ChecklistScreen extends ConsumerStatefulWidget {
  final String? checklistId;
  final Equipment? equipment;

  const ChecklistScreen({
    super.key,
    this.checklistId,
    this.equipment,
  });

  @override
  ConsumerState<ChecklistScreen> createState() => _ChecklistScreenState();
}

class _ChecklistScreenState extends ConsumerState<ChecklistScreen> {
  final PageController _pageController = PageController();
  final Map<String, dynamic> _responses = {};
  int _currentItemIndex = 0;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    if (widget.checklistId != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        ref.read(checklistProvider.notifier).loadChecklist(widget.checklistId!);
      });
    }
  }

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final checklistState = ref.watch(checklistProvider);

    if (checklistState.loading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    if (checklistState.error != null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Error')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error, size: 64, color: Colors.red[300]),
              const SizedBox(height: 16),
              Text(
                'Error al cargar checklist',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 8),
              Text(checklistState.error!),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Volver'),
              ),
            ],
          ),
        ),
      );
    }

    final checklist = checklistState.currentChecklist;
    if (checklist == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Checklist')),
        body: const Center(
          child: Text('No se encontró el checklist'),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(checklist.title),
        actions: [
          IconButton(
            onPressed: _showProgress,
            icon: const Icon(Icons.info_outline),
          ),
        ],
      ),
      body: Column(
        children: [
          // Información del equipo (si está disponible)
          if (widget.equipment != null)
            Container(
              margin: const EdgeInsets.all(16),
              child: EquipmentCompactCard(equipment: widget.equipment!),
            ),

          // Barra de progreso
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Progreso: ${_currentItemIndex + 1}/${checklist.items.length}',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                    Text(
                      '${(checklist.completionPercentage * 100).toInt()}%',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                LinearProgressIndicator(
                  value: (_currentItemIndex + 1) / checklist.items.length,
                  backgroundColor: Colors.grey[300],
                  valueColor: AlwaysStoppedAnimation<Color>(
                    Theme.of(context).primaryColor,
                  ),
                ),
              ],
            ),
          ),

          // Contenido del checklist
          Expanded(
            child: PageView.builder(
              controller: _pageController,
              onPageChanged: (index) {
                setState(() {
                  _currentItemIndex = index;
                });
              },
              itemCount: checklist.items.length,
              itemBuilder: (context, index) {
                final item = checklist.items[index];
                return _buildChecklistItem(item);
              },
            ),
          ),

          // Controles de navegación
          _buildNavigationControls(checklist),
        ],
      ),
    );
  }

  Widget _buildChecklistItem(ChecklistItem item) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Card(
        elevation: 2,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Título del item
              Row(
                children: [
                  Expanded(
                    child: Text(
                      item.title,
                      style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  if (item.isRequired)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.red.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.red.withOpacity(0.3)),
                      ),
                      child: const Text(
                        'Requerido',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.red,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                ],
              ),

              const SizedBox(height: 12),

              // Descripción
              if (item.description.isNotEmpty)
                Text(
                  item.description,
                  style: Theme.of(context).textTheme.bodyLarge,
                ),

              const SizedBox(height: 20),

              // Input según el tipo
              _buildItemInput(item),

              // Notas adicionales
              const SizedBox(height: 16),
              TextField(
                decoration: const InputDecoration(
                  labelText: 'Notas adicionales (opcional)',
                  border: OutlineInputBorder(),
                  hintText: 'Agregar observaciones...',
                ),
                maxLines: 3,
                onChanged: (value) {
                  _responses['${item.id}_notes'] = value;
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildItemInput(ChecklistItem item) {
    switch (item.type) {
      case ChecklistItemType.checkbox:
        return _buildCheckboxInput(item);
      case ChecklistItemType.text:
        return _buildTextInput(item);
      case ChecklistItemType.number:
        return _buildNumberInput(item);
      case ChecklistItemType.select:
        return _buildSelectInput(item);
      case ChecklistItemType.multiSelect:
        return _buildMultiSelectInput(item);
      case ChecklistItemType.photo:
        return _buildPhotoInput(item);
      case ChecklistItemType.signature:
        return _buildSignatureInput(item);
    }
  }

  Widget _buildCheckboxInput(ChecklistItem item) {
    return CheckboxListTile(
      title: const Text('Completado'),
      value: _responses[item.id] == true,
      onChanged: (value) {
        setState(() {
          _responses[item.id] = value ?? false;
        });
      },
      controlAffinity: ListTileControlAffinity.leading,
    );
  }

  Widget _buildTextInput(ChecklistItem item) {
    return TextField(
      decoration: const InputDecoration(
        labelText: 'Respuesta',
        border: OutlineInputBorder(),
      ),
      onChanged: (value) {
        _responses[item.id] = value;
      },
    );
  }

  Widget _buildNumberInput(ChecklistItem item) {
    return TextField(
      decoration: const InputDecoration(
        labelText: 'Valor numérico',
        border: OutlineInputBorder(),
      ),
      keyboardType: TextInputType.number,
      onChanged: (value) {
        _responses[item.id] = double.tryParse(value) ?? 0;
      },
    );
  }

  Widget _buildSelectInput(ChecklistItem item) {
    return DropdownButtonFormField<String>(
      decoration: const InputDecoration(
        labelText: 'Seleccionar opción',
        border: OutlineInputBorder(),
      ),
      value: _responses[item.id],
      items: item.options?.map((option) {
        return DropdownMenuItem(
          value: option,
          child: Text(option),
        );
      }).toList(),
      onChanged: (value) {
        setState(() {
          _responses[item.id] = value;
        });
      },
    );
  }

  Widget _buildMultiSelectInput(ChecklistItem item) {
    final selectedOptions = _responses[item.id] as List<String>? ?? [];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Seleccionar opciones:'),
        const SizedBox(height: 8),
        ...item.options?.map((option) {
          return CheckboxListTile(
            title: Text(option),
            value: selectedOptions.contains(option),
            onChanged: (selected) {
              setState(() {
                if (selected == true) {
                  selectedOptions.add(option);
                } else {
                  selectedOptions.remove(option);
                }
                _responses[item.id] = selectedOptions;
              });
            },
          );
        }).toList() ?? [],
      ],
    );
  }

  Widget _buildPhotoInput(ChecklistItem item) {
    return Column(
      children: [
        ElevatedButton.icon(
          onPressed: () => _takePicture(item.id),
          icon: const Icon(Icons.camera_alt),
          label: const Text('Tomar Fotografía'),
        ),
        if (_responses['${item.id}_photo'] != null)
          Container(
            margin: const EdgeInsets.only(top: 8),
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.green.withOpacity(0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Row(
              children: [
                Icon(Icons.check, color: Colors.green),
                SizedBox(width: 8),
                Text('Fotografía capturada'),
              ],
            ),
          ),
      ],
    );
  }

  Widget _buildSignatureInput(ChecklistItem item) {
    return Column(
      children: [
        ElevatedButton.icon(
          onPressed: () => _captureSignature(item.id),
          icon: const Icon(Icons.draw),
          label: const Text('Capturar Firma'),
        ),
        if (_responses['${item.id}_signature'] != null)
          Container(
            margin: const EdgeInsets.only(top: 8),
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.green.withOpacity(0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Row(
              children: [
                Icon(Icons.check, color: Colors.green),
                SizedBox(width: 8),
                Text('Firma capturada'),
              ],
            ),
          ),
      ],
    );
  }

  Widget _buildNavigationControls(Checklist checklist) {
    final isLastItem = _currentItemIndex == checklist.items.length - 1;
    final isFirstItem = _currentItemIndex == 0;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).scaffoldBackgroundColor,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: SafeArea(
        child: Row(
          children: [
            if (!isFirstItem)
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: _previousItem,
                  icon: const Icon(Icons.arrow_back),
                  label: const Text('Anterior'),
                ),
              ),
            if (!isFirstItem && !isLastItem) const SizedBox(width: 16),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: isLastItem ? _submitChecklist : _nextItem,
                icon: Icon(isLastItem ? Icons.check : Icons.arrow_forward),
                label: Text(isLastItem ? 'Finalizar' : 'Siguiente'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: isLastItem ? Colors.green : null,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _previousItem() {
    if (_currentItemIndex > 0) {
      _pageController.previousPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  void _nextItem() {
    if (_currentItemIndex < ref.read(checklistProvider).currentChecklist!.items.length - 1) {
      _pageController.nextPage(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  Future<void> _takePicture(String itemId) async {
    final ImagePicker picker = ImagePicker();
    final XFile? image = await picker.pickImage(source: ImageSource.camera);
    
    if (image != null) {
      setState(() {
        _responses['${itemId}_photo'] = image.path;
      });
    }
  }

  Future<void> _captureSignature(String itemId) async {
    // Implementar captura de firma
    // Por ahora, simular captura exitosa
    setState(() {
      _responses['${itemId}_signature'] = 'signature_captured';
    });
    
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Función de firma en desarrollo')),
    );
  }

  void _showProgress() {
    final checklist = ref.read(checklistProvider).currentChecklist!;
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Progreso del Checklist'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('${checklist.completedItemsCount}/${checklist.items.length} items completados'),
            const SizedBox(height: 16),
            LinearProgressIndicator(
              value: checklist.completionPercentage,
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cerrar'),
          ),
        ],
      ),
    );
  }

  Future<void> _submitChecklist() async {
    if (_isSubmitting) return;

    setState(() {
      _isSubmitting = true;
    });

    try {
      await ref.read(checklistProvider.notifier).submitChecklist(
        widget.checklistId!,
        _responses,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Checklist completado exitosamente'),
            backgroundColor: Colors.green,
          ),
        );
        Navigator.pop(context, true);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error al enviar checklist: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isSubmitting = false;
        });
      }
    }
  }
}