import type { KeyboardEvent } from 'react';
import type { FilterCounts, TaskFilter } from '../types/task';

interface FilterTabsProps {
  activeFilter: TaskFilter;
  counts: FilterCounts;
  onFilterChange: (filter: TaskFilter) => void;
}

interface FilterOption {
  id: TaskFilter;
  label: string;
}

const FILTER_OPTIONS: readonly FilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
];

export function FilterTabs({
  activeFilter,
  counts,
  onFilterChange,
}: FilterTabsProps): JSX.Element {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ): void => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % FILTER_OPTIONS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = FILTER_OPTIONS.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    const nextOption = FILTER_OPTIONS[nextIndex];
    if (!nextOption) {
      return;
    }

    event.preventDefault();
    onFilterChange(nextOption.id);
    document.getElementById(`filter-tab-${nextOption.id}`)?.focus();
  };

  return (
    <div
      className="filter-tabs"
      role="tablist"
      aria-label="Filter tasks by status"
    >
      {FILTER_OPTIONS.map((option, index) => {
        const isSelected = activeFilter === option.id;
        const count = counts[option.id];
        const countLabel = count === 1 ? 'task' : 'tasks';

        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            id={`filter-tab-${option.id}`}
            tabIndex={isSelected ? 0 : -1}
            aria-selected={isSelected}
            aria-controls="task-list-panel"
            className={`filter-tab${isSelected ? ' is-active' : ''}`}
            onClick={() => onFilterChange(option.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span>{option.label}</span>
            <span
              className="filter-count"
              aria-label={`${count} ${countLabel}`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
