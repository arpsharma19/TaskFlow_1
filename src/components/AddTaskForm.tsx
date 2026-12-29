import { useState, useRef } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { Plus, AlertCircle } from 'lucide-react';

interface AddTaskFormProps {
  onAddTask: (title: string) => void;
}

export function AddTaskForm({ onAddTask }: AddTaskFormProps): JSX.Element {
  const [title, setTitle] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = title.trim();

    if (trimmed.length === 0) {
      setError('Please enter a task title before adding.');
      inputRef.current?.focus();
      return;
    }

    onAddTask(trimmed);
    setTitle('');
    setError(null);
    inputRef.current?.focus();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setTitle(event.target.value);
    if (error !== null && event.target.value.trim().length > 0) {
      setError(null);
    }
  };

  return (
    <form
      className="add-task-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add a new task"
    >
      <div className="add-task-row">
        <label htmlFor="new-task-input" className="sr-only">
          New task title
        </label>
        <input
          ref={inputRef}
          id="new-task-input"
          type="text"
          className={`add-task-input${error ? ' has-error' : ''}`}
          placeholder="Add a new task..."
          value={title}
          onChange={handleChange}
          maxLength={200}
          autoComplete="off"
          aria-invalid={error !== null}
          aria-describedby={error ? 'add-task-error' : undefined}
        />
        <button type="submit" className="btn-primary add-task-btn">
          <Plus size={18} strokeWidth={2.25} aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>

      {error && (
        <p id="add-task-error" className="form-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}
