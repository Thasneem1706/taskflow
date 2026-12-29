import { ArrowLeft, Calendar, Pencil, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toApiError, updateTask } from '../api/client';
import { Assignee } from '../components/Assignee';
import { AssigneeSelect } from '../components/AssigneeSelect';
import { DueDate, PriorityPill, StatusPill } from '../components/Badges';
import { DeleteTaskModal } from '../components/DeleteTaskModal';
import { ErrorPanel, InlineError, Loading } from '../components/Feedback';
import { TaskFormModal } from '../components/TaskFormModal';
import { useFetch } from '../hooks/useFetch';
import { formatDateTime, STATUS_LABELS } from '../lib/format';
import { TASK_STATUSES, type Task, type TaskInput, type TaskStatus } from '../types';
import { NotFoundPage } from './NotFoundPage';

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-2 py-3 text-sm first:pt-0 last:pb-0">
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** A card with one dropdown that saves as soon as it changes. */
function QuickEditCard({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <section className="panel p-5">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <div className="mt-2">
          <InlineError>{error}</InlineError>
        </div>
      )}
    </section>
  );
}

type QuickField = 'status' | 'assigneeId';

function TaskDetails({ initialTask }: { initialTask: Task }) {
  const navigate = useNavigate();
  const [task, setTask] = useState(initialTask);
  const [modal, setModal] = useState<'edit' | 'delete' | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveErrors, setSaveErrors] = useState<Partial<Record<QuickField, string>>>({});

  async function save<K extends QuickField>(field: K, value: TaskInput[K]) {
    setSaving(true);
    setSaveErrors({});
    try {
      setTask((await updateTask(task.id, { [field]: value })).data);
    } catch (caught) {
      const { message, fieldErrors } = toApiError(caught);
      setSaveErrors({ [field]: fieldErrors[field] ?? message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="panel @container p-5 sm:p-6">
          <header className="flex flex-col gap-4 border-b border-line/60 pb-6 @xl:flex-row @xl:items-start @xl:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap gap-2">
                <StatusPill status={task.status} />
                <PriorityPill priority={task.priority} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight break-words">{task.title}</h1>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" className="btn btn-secondary shadow-xs" onClick={() => setModal('edit')}>
                <Pencil aria-hidden className="size-4" /> Edit
              </button>
              <button
                type="button"
                className="btn btn-secondary text-danger shadow-xs"
                onClick={() => setModal('delete')}
              >
                <Trash2 aria-hidden className="size-4" /> Delete
              </button>
            </div>
          </header>
          <h2 className="mt-6 mb-2 text-sm font-semibold">Description</h2>
          <p className="max-w-prose text-sm leading-relaxed break-words whitespace-pre-wrap text-muted">
            {task.description || 'No description.'}
          </p>
        </article>

        <div className="space-y-6">
          <QuickEditCard id="task-status" label="Update status" error={saveErrors.status}>
            <select
              id="task-status"
              className="field"
              value={task.status}
              disabled={saving}
              onChange={(event) => save('status', event.target.value as TaskStatus)}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </QuickEditCard>

          <QuickEditCard id="task-assignee" label="Assignee" error={saveErrors.assigneeId}>
            <AssigneeSelect
              id="task-assignee"
              className="field"
              value={task.assigneeId}
              current={task.assignee}
              disabled={saving}
              onChange={(assigneeId) => save('assigneeId', assigneeId)}
            />
          </QuickEditCard>

          <section aria-label="Task properties" className="panel p-5">
            <dl className="divide-y divide-line/60">
              <Property label="Due date">
                <span className="flex items-center gap-2">
                  <Calendar aria-hidden className="size-4 shrink-0 text-muted" />
                  <DueDate task={task} />
                </span>
              </Property>
              <Property label="Assignee">
                <Assignee assignee={task.assignee} />
              </Property>
              <Property label="Created">{formatDateTime(task.createdAt)}</Property>
              <Property label="Last updated">{formatDateTime(task.updatedAt)}</Property>
            </dl>
          </section>
        </div>
      </div>

      {modal === 'edit' && (
        <TaskFormModal
          task={task}
          onClose={() => setModal(null)}
          onSaved={(updated) => {
            setTask(updated);
            setModal(null);
          }}
        />
      )}
      {modal === 'delete' && (
        <DeleteTaskModal
          task={task}
          onClose={() => setModal(null)}
          onDeleted={() => navigate('/tasks', { replace: true })}
        />
      )}
    </>
  );
}

export function TaskDetailsPage() {
  const { id = '' } = useParams();
  const { data, error, reload } = useFetch<{ data: Task }>(`/tasks/${encodeURIComponent(id)}`);

  // 400 means the id in the URL is malformed, which to a visitor is also "no such task".
  if (error?.status === 404 || error?.status === 400) {
    return (
      <NotFoundPage
        title="Task not found"
        message="It may have been deleted, or the link is wrong."
        to="/tasks"
        linkLabel="Back to tasks"
      />
    );
  }

  return (
    <>
      <Link
        to="/tasks"
        className="mb-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" /> Back to tasks
      </Link>
      {error ? (
        <ErrorPanel error={error} onRetry={reload} />
      ) : data ? (
        <TaskDetails key={data.data.id} initialTask={data.data} />
      ) : (
        <Loading label="Loading task…" />
      )}
    </>
  );
}
