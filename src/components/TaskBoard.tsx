import { useState, useCallback, useMemo } from 'react';
import type { FilterCounts, Task, TaskFilter } from '../types/task';
import { AddTaskForm } from './AddTaskForm';
import { FilterTabs } from './FilterTabs';
import { TaskList } from './TaskList';

interface TaskBoardProps {
  tasks: readonly Task[];
  onTasksChange: (updater: (prevTasks: Task[]) => Task[]) => void;
}

function generateTaskId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function TaskBoard({
  tasks,
  onTasksChange,
}: TaskBoardProps): JSX.Element {
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');

  const handleAddTask = useCallback(
    (title: string): void => {
      const newTask: Task = {
        id: generateTaskId(),
        title,
        completed: false,
        createdAt: Date.now(),
      };
      onTasksChange((prevTasks) => [newTask, ...prevTasks]);
    },
    [onTasksChange]
  );

  const handleToggleTask = useCallback(
    (id: string): void => {
      onTasksChange((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, completed: !task.completed } : task
        )
      );
    },
    [onTasksChange]
  );

  const handleDeleteTask = useCallback(
    (id: string): void => {
      onTasksChange((prevTasks) => prevTasks.filter((task) => task.id !== id));
    },
    [onTasksChange]
  );

  const handleEditTask = useCallback(
    (id: string, newTitle: string): void => {
      const trimmed = newTitle.trim();
      if (trimmed.length === 0) {
        return;
      }
      onTasksChange((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, title: trimmed } : task
        )
      );
    },
    [onTasksChange]
  );

  const counts = useMemo<FilterCounts>(() => {
    const active = tasks.reduce(
      (total, task) => (task.completed ? total : total + 1),
      0
    );
    const done = tasks.length - active;

    return {
      all: tasks.length,
      active,
      done,
    };
  }, [tasks]);

  const filteredTasks = useMemo<Task[]>(() => {
    switch (activeFilter) {
      case 'active':
        return tasks.filter((task) => !task.completed);
      case 'done':
        return tasks.filter((task) => task.completed);
      case 'all':
      default:
        return [...tasks];
    }
  }, [tasks, activeFilter]);

  const completionPercent =
    counts.all === 0 ? 0 : Math.round((counts.done / counts.all) * 100);

  return (
    <main className="main-content">
      <div className="container">
        <section className="welcome-section" aria-labelledby="welcome-heading">
          <div className="welcome-text">
            <h1 id="welcome-heading" className="welcome-title">
              Welcome back!
            </h1>
            <p className="welcome-subtitle">
              Stay organized and productive.
            </p>
          </div>

          {counts.all > 0 && (
            <div className="progress-card" aria-label={`Completion progress: ${completionPercent}%`}>
              <div className="progress-header">
                <span className="progress-label">Progress</span>
                <span className="progress-value">{completionPercent}%</span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}
        </section>

        <section className="board-surface" aria-label="Task management board">
          <AddTaskForm onAddTask={handleAddTask} />

          <div className="board-toolbar">
            <FilterTabs
              activeFilter={activeFilter}
              counts={counts}
              onFilterChange={setActiveFilter}
            />
          </div>

          <div className="board-divider" aria-hidden="true" />

          <TaskList
            tasks={filteredTasks}
            totalTasks={counts.all}
            activeFilter={activeFilter}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onEditTask={handleEditTask}
          />

          <div className="board-divider" aria-hidden="true" />

          <footer className="board-footer">
            <p className="open-tasks-summary" aria-live="polite">
              Open tasks:{' '}
              <strong className="open-tasks-count">{counts.active}</strong>
            </p>
            <p className="board-hint">
              Click a title to edit · Enter to save · Esc to cancel
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}
