import { useState, useRef, useEffect } from 'react';
import type { KeyboardEvent, ChangeEvent } from 'react';
import { Check, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import type { Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
}

export function TaskCard({
  task,
  onToggle,
  onDelete,
  onEdit,
}: TaskCardProps): JSX.Element {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [draftTitle, setDraftTitle] = useState<string>(task.title);
  const [editError, setEditError] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement | null>(null);
  const skipBlurRef = useRef<boolean>(false);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      const length = editInputRef.current.value.length;
      editInputRef.current.setSelectionRange(length, length);
    }
  }, [isEditing]);

  const startEditing = (): void => {
    skipBlurRef.current = false;
    setDraftTitle(task.title);
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEditing = (): void => {
    skipBlurRef.current = true;
    setDraftTitle(task.title);
    setEditError(null);
    setIsEditing(false);
  };

  const commitEditing = (): void => {
    const trimmed = draftTitle.trim();

    if (trimmed.length === 0) {
      setEditError('Task title cannot be empty.');
      editInputRef.current?.focus();
      return;
    }

    skipBlurRef.current = true;
    if (trimmed !== task.title) {
      onEdit(task.id, trimmed);
    }
    setEditError(null);
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitEditing();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setDraftTitle(event.target.value);
    if (editError !== null && event.target.value.trim().length > 0) {
      setEditError(null);
    }
  };

  const handleBlur = (): void => {
    if (skipBlurRef.current) {
      skipBlurRef.current = false;
      return;
    }

    const trimmed = draftTitle.trim();
    if (trimmed.length === 0) {
      setDraftTitle(task.title);
      setEditError(null);
      setIsEditing(false);
      return;
    }

    if (trimmed !== task.title) {
      onEdit(task.id, trimmed);
    }
    setEditError(null);
    setIsEditing(false);
  };

  const formattedDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(task.createdAt);

  return (
    <li
      className={`task-card${task.completed ? ' is-completed' : ''}${
        isEditing ? ' is-editing' : ''
      }`}
    >
      <div className="task-card-main">
        <label
          className="checkbox-wrapper"
          aria-label={
            task.completed
              ? `Mark "${task.title}" as active`
              : `Mark "${task.title}" as completed`
          }
        >
          <input
            type="checkbox"
            className="checkbox-input"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
          />
          <span className="checkbox-visual" aria-hidden="true">
            {task.completed && <Check size={13} strokeWidth={3} />}
          </span>
        </label>

        {isEditing ? (
          <div className="task-edit-container">
            <label htmlFor={`edit-task-${task.id}`} className="sr-only">
              Edit task title
            </label>
            <input
              ref={editInputRef}
              id={`edit-task-${task.id}`}
              type="text"
              className={`task-edit-input${editError ? ' has-error' : ''}`}
              value={draftTitle}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              maxLength={200}
              aria-invalid={editError !== null}
              aria-describedby={
                editError ? `edit-error-${task.id}` : undefined
              }
            />
            <div className="task-edit-actions">
              <button
                type="button"
                className="icon-btn icon-btn-save"
                aria-label="Save task title"
                title="Save (Enter)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={commitEditing}
              >
                <Check size={16} strokeWidth={2.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-cancel"
                aria-label="Cancel editing"
                title="Cancel (Esc)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={cancelEditing}
              >
                <X size={16} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="task-content">
            <button
              type="button"
              className="task-title-btn"
              onClick={startEditing}
              onDoubleClick={startEditing}
              title="Click to edit task"
              aria-label={`Edit task: ${task.title}`}
            >
              <span className="task-title">{task.title}</span>
            </button>
            <span className="task-meta">{formattedDate}</span>
          </div>
        )}

        {!isEditing && (
          <div className="task-actions">
            <button
              type="button"
              className="icon-btn task-edit-trigger"
              onClick={startEditing}
              aria-label={`Edit "${task.title}"`}
              title="Edit task"
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="delete-btn"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete "${task.title}"`}
              title="Delete task"
            >
              <Trash2 size={15} aria-hidden="true" />
              <span className="delete-btn-text">Delete</span>
            </button>
          </div>
        )}
      </div>

      {isEditing && editError && (
        <p id={`edit-error-${task.id}`} className="task-edit-error" role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          <span>{editError}</span>
        </p>
      )}
    </li>
  );
}
