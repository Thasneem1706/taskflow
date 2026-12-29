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
      className={`inline-block justify-self-start rounded-sm px-1.5 py-0.5 text-[11px] font-bold uppercase whitespace-nowrap ${STATUS_STYLES[status]}`}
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

const PILL =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap';

const STATUS_PILLS: Record<TaskStatus, string> = {
  todo: 'border-slate-200 bg-slate-100 text-slate-700',
  'in-progress': 'border-blue-200 bg-blue-50 text-blue-700',
  'in-review': 'border-amber-200 bg-amber-50 text-amber-800',
  done: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const PRIORITY_PILLS: Record<TaskPriority, { pill: string; dot: string }> = {
  low: { pill: 'border-slate-200 bg-slate-50 text-slate-600', dot: 'bg-slate-400' },
  medium: { pill: 'border-sky-200 bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
  high: { pill: 'border-orange-200 bg-orange-50 text-orange-700', dot: 'bg-orange-500' },
  urgent: { pill: 'border-red-200 bg-red-50 text-red-700', dot: 'bg-red-500' },
};

export function StatusPill({ status }: { status: TaskStatus }) {
  return <span className={`${PILL} ${STATUS_PILLS[status]}`}>{STATUS_LABELS[status]}</span>;
}

export function PriorityPill({ priority }: { priority: TaskPriority }) {
  const { pill, dot } = PRIORITY_PILLS[priority];
  return (
    <span className={`${PILL} ${pill}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function DueDate({ task }: { task: Task }) {
  if (!task.dueDate) return <span className="text-sm text-muted">No due date</span>;
  return (
    <span
      className={`text-sm tabular-nums ${task.isOverdue ? 'font-semibold text-danger' : ''}`}
    >
      <span className="whitespace-nowrap">{formatDay(task.dueDate)}</span>
      {task.isOverdue && ' (overdue)'}
    </span>
  );
}
