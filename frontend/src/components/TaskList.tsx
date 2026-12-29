import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Task, TaskListResponse } from '../types';
import { Assignee } from './Assignee';
import { DueDate, PriorityLabel, StatusBadge } from './Badges';

export function TaskList({
  tasks,
  onEdit,
  onDelete,
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  return (
    <ul className="panel divide-y divide-line">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 first:rounded-t-xl last:rounded-b-xl hover:bg-canvas xl:grid-cols-[minmax(0,1fr)_6rem_5.5rem_11.5rem_10rem_auto]"
        >
          <Link to={`/tasks/${task.id}`} className="font-medium break-words hover:text-brand hover:underline">
            {task.title}
          </Link>
          {/* One wrapped line on small screens, separate columns on large ones. */}
          <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 xl:contents">
            <StatusBadge status={task.status} />
            <PriorityLabel priority={task.priority} />
            <DueDate task={task} />
            <Assignee assignee={task.assignee} />
          </div>
          <div className="-mr-2 flex">
            <button
              type="button"
              className="btn-icon"
              aria-label={`Edit ${task.title}`}
              onClick={() => onEdit(task)}
            >
              <Pencil aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              className="btn-icon hover:text-danger"
              aria-label={`Delete ${task.title}`}
              onClick={() => onDelete(task)}
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Pager({
  pagination: { page, limit, total, totalPages },
  onPage,
}: {
  pagination: TaskListResponse['pagination'];
  onPage: (page: number) => void;
}) {
  return (
    <div className="mt-4 flex min-h-10 items-center justify-between gap-4 text-sm text-muted tabular-nums">
      <p>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </p>
      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1">
          <button
            type="button"
            className="btn-icon"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          Page {page} of {totalPages}
          <button
            type="button"
            className="btn-icon"
            aria-label="Next page"
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </nav>
      )}
    </div>
  );
}
