import { ChevronDown, ChevronUp, ChevronsUp, Equal } from 'lucide-react';
import { formatDay, PRIORITY_LABELS, STATUS_LABELS } from '../lib/format';
import type { Task, TaskPriority, TaskStatus } from '../types';

const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: 'bg-[#dcdfe4] text-[#44546f]',
  'in-progress': 'bg-brand-soft text-brand-dark',
  'in-review': 'bg-amber-100 text-amber-800',
  done: 'bg-[#dcfff1] text-[#216e4e]',
};

const PRIORITY_STYLES = {
  low: { Icon: ChevronDown, color: 'text-slate-500' },
  medium: { Icon: Equal, color: 'text-sky-600' },
  high: { Icon: ChevronUp, color: 'text-[#e56910]' },
  urgent: { Icon: ChevronsUp, color: 'text-danger' },
} satisfies Record<TaskPriority, unknown>;

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-block justify-self-start rounded-md px-1.5 py-0.5 text-[11px] font-bold uppercase whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: TaskPriority }) {
  const { Icon, color } = PRIORITY_STYLES[priority];
  return (
    <span className="inline-flex items-center gap-1 text-sm whitespace-nowrap">
      <Icon aria-hidden className={`size-4 ${color}`} strokeWidth={2.5} />
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function DueDate({ task }: { task: Task }) {
  if (!task.dueDate) return <span className="text-sm text-muted">No due date</span>;
  return (
    <span
      className={`text-sm whitespace-nowrap tabular-nums ${task.isOverdue ? 'font-semibold text-danger' : ''}`}
    >
      {formatDay(task.dueDate)}
      {task.isOverdue && ' (overdue)'}
    </span>
  );
}
