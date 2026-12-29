import { CircleCheck, Clock, ListTodo, Plus, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Assignee } from '../components/Assignee';
import { DueDate, PriorityLabel, StatusBadge } from '../components/Badges';
import { ErrorPanel, Loading } from '../components/Feedback';
import { PageHeader } from '../components/PageHeader';
import { TaskFormModal } from '../components/TaskFormModal';
import { useFetch } from '../hooks/useFetch';
import { PRIORITY_LABELS, STATUS_LABELS } from '../lib/format';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Dashboard,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../types';

interface StatTileProps {
  label: string;
  value: string;
  note: string;
  to: string;
  Icon: LucideIcon;
  /** Background and text colour of the icon box. */
  iconColor: string;
}

function StatTile({ label, value, note, to, Icon, iconColor }: StatTileProps) {
  return (
    <Link to={to} className="panel block p-4 transition-colors hover:border-brand sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconColor}`}>
          <Icon aria-hidden className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </Link>
  );
}

const STATUS_BARS: Record<TaskStatus, string> = {
  todo: 'bg-slate-400',
  'in-progress': 'bg-blue-500',
  'in-review': 'bg-amber-500',
  done: 'bg-emerald-600',
};

const PRIORITY_BARS: Record<TaskPriority, string> = {
  low: 'bg-slate-400',
  medium: 'bg-sky-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500',
};

interface BarRow {
  label: string;
  count: number;
  color: string;
  to: string;
}

/** Each bar shows its share of all tasks. */
function BarList({ title, total, rows }: { title: string; total: number; rows: BarRow[] }) {
  return (
    <section className="panel p-5">
      <h2 className="mb-3 font-bold">{title}</h2>
      <ul className="space-y-1">
        {rows.map(({ label, count, color, to }) => {
          const percent = total === 0 ? 0 : (count / total) * 100;
          return (
            <li key={label}>
              <Link to={to} className="-mx-2 block rounded-lg px-2 py-1.5 text-sm hover:bg-canvas">
                <span className="flex items-center justify-between gap-3">
                  <span className="font-medium">{label}</span>
                  <span className="text-muted tabular-nums">
                    {count} · {Math.round(percent)}%
                  </span>
                </span>
                <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-slate-100">
                  <span className={`block h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TaskPanel({
  title,
  tasks,
  empty,
  detail,
}: {
  title: string;
  tasks: Task[];
  empty: string;
  detail: 'due' | 'priority';
}) {
  return (
    <section className="panel p-5">
      <h2 className="mb-2 font-bold">{title}</h2>
      {tasks.length === 0 ? (
        <p className="py-6 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {tasks.map((task) => (
            <li key={task.id} className="py-3 last:pb-0">
              <Link
                to={`/tasks/${task.id}`}
                className="font-medium break-words hover:text-brand hover:underline"
              >
                {task.title}
              </Link>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <StatusBadge status={task.status} />
                {detail === 'due' ? <DueDate task={task} /> : <PriorityLabel priority={task.priority} />}
                <Assignee assignee={task.assignee} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DashboardContent({ dashboard }: { dashboard: Dashboard }) {
  const { stats, needsAttention, recentlyUpdated } = dashboard;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="All tasks"
          value={String(stats.total)}
          note={`${stats.total - stats.byStatus.done} still open`}
          to="/tasks"
          Icon={ListTodo}
          iconColor="bg-indigo-50 text-indigo-600"
        />
        <StatTile
          label="In progress"
          value={String(stats.byStatus['in-progress'])}
          note={`${stats.byStatus['in-review']} in review`}
          to="/tasks?status=in-progress"
          Icon={Clock}
          iconColor="bg-blue-50 text-blue-600"
        />
        <StatTile
          label="Overdue"
          value={String(stats.overdue)}
          note={`${stats.dueSoon} due in 7 days`}
          to="/tasks?overdue=true"
          Icon={TriangleAlert}
          iconColor="bg-red-50 text-red-600"
        />
        <StatTile
          label="Completed"
          value={`${stats.completionRate}%`}
          note={`${stats.byStatus.done} of ${stats.total} done`}
          to="/tasks?status=done"
          Icon={CircleCheck}
          iconColor="bg-emerald-50 text-emerald-600"
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Tasks by status"
          total={stats.total}
          rows={TASK_STATUSES.map((status) => ({
            label: STATUS_LABELS[status],
            count: stats.byStatus[status],
            color: STATUS_BARS[status],
            to: `/tasks?status=${status}`,
          }))}
        />
        <BarList
          title="Tasks by priority"
          total={stats.total}
          rows={[...TASK_PRIORITIES].reverse().map((priority) => ({
            label: PRIORITY_LABELS[priority],
            count: stats.byPriority[priority],
            color: PRIORITY_BARS[priority],
            to: `/tasks?priority=${priority}`,
          }))}
        />
        <TaskPanel
          title="Overdue and due soon"
          tasks={needsAttention}
          empty="Nothing is due in the next 7 days."
          detail="due"
        />
        <TaskPanel
          title="Recently updated"
          tasks={recentlyUpdated}
          empty="No tasks yet. Create one to get started."
          detail="priority"
        />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { data, error, reload } = useFetch<{ data: Dashboard }>('/dashboard');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        title="Dashboard"
        action={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <Plus aria-hidden className="size-4" /> New task
          </button>
        }
      />
      {error ? (
        <ErrorPanel error={error} onRetry={reload} />
      ) : data ? (
        <DashboardContent dashboard={data.data} />
      ) : (
        <Loading label="Loading dashboard…" />
      )}
      {creating && (
        <TaskFormModal onClose={() => setCreating(false)} onSaved={(task) => navigate(`/tasks/${task.id}`)} />
      )}
    </>
  );
}
