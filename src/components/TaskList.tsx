import { ClipboardList, CheckCircle2, Sparkles } from 'lucide-react';
import type { Task, TaskFilter } from '../types/task';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: readonly Task[];
  totalTasks: number;
  activeFilter: TaskFilter;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (id: string, newTitle: string) => void;
}

interface EmptyStateCopy {
  title: string;
  description: string;
  kind: 'empty' | 'active' | 'done';
}

function getEmptyStateCopy(
  totalTasks: number,
  activeFilter: TaskFilter
): EmptyStateCopy {
  if (totalTasks === 0) {
    return {
      title: 'No tasks yet. Add your first task and get things moving!',
      description: 'Type a task above and press Enter or click Add Task.',
      kind: 'empty',
    };
  }

  if (activeFilter === 'active') {
    return {
      title: 'No active tasks found.',
      description: 'You are all caught up — every task on your board is done!',
      kind: 'active',
    };
  }

  return {
    title: 'No completed tasks yet.',
    description: 'Check off a task to track your progress here.',
    kind: 'done',
  };
}

export function TaskList({
  tasks,
  totalTasks,
  activeFilter,
  onToggleTask,
  onDeleteTask,
  onEditTask,
}: TaskListProps): JSX.Element {
  if (tasks.length === 0) {
    const emptyCopy = getEmptyStateCopy(totalTasks, activeFilter);

    return (
      <div
        id="task-list-panel"
        role="tabpanel"
        aria-labelledby={`filter-tab-${activeFilter}`}
        className="empty-state"
      >
        <div className={`empty-state-icon is-${emptyCopy.kind}`} aria-hidden="true">
          {emptyCopy.kind === 'empty' && <ClipboardList size={28} strokeWidth={1.75} />}
          {emptyCopy.kind === 'active' && <Sparkles size={28} strokeWidth={1.75} />}
          {emptyCopy.kind === 'done' && <CheckCircle2 size={28} strokeWidth={1.75} />}
        </div>
        <p className="empty-state-title">{emptyCopy.title}</p>
        <p className="empty-state-desc">{emptyCopy.description}</p>
      </div>
    );
  }

  return (
    <div
      id="task-list-panel"
      role="tabpanel"
      aria-labelledby={`filter-tab-${activeFilter}`}
    >
      <ul className="task-list" aria-label="Tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={onToggleTask}
            onDelete={onDeleteTask}
            onEdit={onEditTask}
          />
        ))}
      </ul>
    </div>
  );
}
