import { initials } from '../lib/format';
import type { Task } from '../types';

export function Assignee({ assignee }: { assignee: Task['assignee'] }) {
  if (!assignee) return <span className="text-sm text-muted">Unassigned</span>;
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 text-sm">
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[10px] font-bold text-brand-dark"
      >
        {initials(assignee.name)}
      </span>
      <span className="sr-only">Assigned to </span>
      <span className="truncate">{assignee.name}</span>
    </span>
  );
}
