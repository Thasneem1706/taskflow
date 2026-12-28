import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toApiError, updateTask } from '../api/client';
import { DueDate, PriorityLabel } from '../components/Badges';
import { DeleteTaskModal } from '../components/DeleteTaskModal';
import { ErrorPanel, InlineError, Loading } from '../components/Feedback';
import { TaskFormModal } from '../components/TaskFormModal';
import { useFetch } from '../hooks/useFetch';
import { formatDateTime, STATUS_LABELS } from '../lib/format';
import { TASK_STATUSES, type Task, type TaskStatus } from '../types';
import { NotFoundPage } from './NotFoundPage';

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="mb-1 text-sm text-muted">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function TaskDetails({ initialTask }: { initialTask: Task }) {
  const navigate = useNavigate();
  const [task, setTask] = useState(initialTask);
  const [modal, setModal] = useState<'edit' | 'delete' | null>(null);
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  async function changeStatus(status: TaskStatus) {
    setStatusSaving(true);
    setStatusError(null);
    try {
      setTask((await updateTask(task.id, { status })).data);
    } catch (caught) {
      setStatusError(toApiError(caught).message);
    } finally {
      setStatusSaving(false);
    }
  }

  return (
    <>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-bold tracking-tight break-words">{task.title}</h1>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setModal('edit')}>
            <Pencil aria-hidden className="size-4" /> Edit
          </button>
          <button type="button" className="btn btn-secondary text-danger" onClick={() => setModal('delete')}>
            <Trash2 aria-hidden className="size-4" /> Delete
          </button>
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="panel p-5">
          <h2 className="mb-2 font-bold">Description</h2>
          <p className={`max-w-prose break-words whitespace-pre-wrap ${task.description ? '' : 'text-muted'}`}>
            {task.description || 'No description.'}
          </p>
        </section>

        <section aria-label="Task properties" className="panel p-5">
          <label htmlFor="task-status" className="mb-1 block text-sm text-muted">
            Status
          </label>
          <select
            id="task-status"
            className="field"
            value={task.status}
            disabled={statusSaving}
            onChange={(event) => changeStatus(event.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          {statusError && (
            <div className="mt-2">
              <InlineError>{statusError}</InlineError>
            </div>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-1">
            <Property label="Priority">
              <PriorityLabel priority={task.priority} />
            </Property>
            <Property label="Due date">
              <DueDate task={task} />
            </Property>
            <Property label="Created">{formatDateTime(task.createdAt)}</Property>
            <Property label="Last updated">{formatDateTime(task.updatedAt)}</Property>
          </dl>
        </section>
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
        <ArrowLeft aria-hidden className="size-4" /> All tasks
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
