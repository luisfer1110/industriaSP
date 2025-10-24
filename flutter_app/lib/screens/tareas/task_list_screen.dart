import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/task_provider.dart';
import '../../widgets/task_card.dart';
import 'task_detail_screen.dart';

class TaskListScreen extends ConsumerWidget {
  const TaskListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(taskProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Tareas asignadas')),
      body: RefreshIndicator(
        onRefresh: () => ref.read(taskProvider.notifier).fetchAssigned(),
        child: ListView.builder(
          itemCount: state.tasks.length,
          itemBuilder: (ctx, i) {
            final t = state.tasks[i];
            return TaskCard(
              task: t,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => TaskDetailScreen(task: t)),
              ),
            );
          },
        ),
      ),
    );
  }
}