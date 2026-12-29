import { useCallback } from 'react';
import { Header } from './components/Header';
import { TaskBoard } from './components/TaskBoard';
import { useLocalStorage } from './hooks/useLocalStorage';
import { isTaskArray } from './types/task';
import type { Task } from './types/task';

const STORAGE_KEY = 'taskflow_tasks';
const INITIAL_TASKS: Task[] = [];

export function App(): JSX.Element {
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    STORAGE_KEY,
    INITIAL_TASKS,
    isTaskArray
  );

  const handleTasksChange = useCallback(
    (updater: (prevTasks: Task[]) => Task[]): void => {
      setTasks(updater);
    },
    [setTasks]
  );

  return (
    <div className="app-shell">
      <Header totalTasks={tasks.length} />
      <TaskBoard tasks={tasks} onTasksChange={handleTasksChange} />
    </div>
  );
}

export default App;
