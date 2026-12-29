import { CheckSquare } from 'lucide-react';

interface HeaderProps {
  totalTasks: number;
}

export function Header({ totalTasks }: HeaderProps): JSX.Element {
  const taskLabel = totalTasks === 1 ? 'task' : 'tasks';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <CheckSquare size={20} strokeWidth={2.25} />
          </div>
          <div className="brand-copy">
            <span className="brand-name">TaskFlow</span>
            <p className="brand-tagline">
              Organize your day, one task at a time.
            </p>
          </div>
        </div>

        <div
          className="header-badge"
          aria-label={`Total tasks: ${totalTasks}`}
        >
          <span className="header-badge-count">{totalTasks}</span>
          <span className="header-badge-label">total {taskLabel}</span>
        </div>
      </div>
    </header>
  );
}
