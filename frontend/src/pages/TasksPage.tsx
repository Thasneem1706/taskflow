import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DeleteTaskModal } from '../components/DeleteTaskModal';
import { ErrorPanel, Loading } from '../components/Feedback';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { TaskFormModal } from '../components/TaskFormModal';
import { Pager, TaskList } from '../components/TaskList';
import { useFetch } from '../hooks/useFetch';
import { PRIORITY_LABELS, STATUS_LABELS } from '../lib/format';
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskListResponse } from '../types';

const FILTERS = ['search', 'status', 'priority', 'overdue'];

type OpenModal = { type: 'create' } | { type: 'edit' | 'delete'; task: Task } | null;

export function TasksPage() {
  // Filters live in the URL so they survive a refresh and can be linked to.
  const [params, setParams] = useSearchParams();
  const [modal, setModal] = useState<OpenModal>(null);

  const query = new URLSearchParams();
  for (const name of [...FILTERS, 'sort', 'page']) {
    const value = params.get(name);
    if (value) query.set(name, value);
  }
  const { data, error, loading, reload } = useFetch<TaskListResponse>(`/tasks?${query}`);
  const hasFilters = FILTERS.some((name) => params.get(name));

  function setParam(name: string, value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== 'page') next.delete('page');
        return next;
      },
      { replace: name === 'search' },
    );
  }

  function closeAndReload() {
    setModal(null);
    reload();
  }

  return (
    <>
      <PageHeader
        title="Tasks"
        action={
          <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'create' })}>
            <Plus aria-hidden className="size-4" /> New task
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_10rem_10rem_11rem]">
        <div className="col-span-2 lg:col-span-1">
          <SearchInput value={params.get('search') ?? ''} onSearch={(text) => setParam('search', text)} />
        </div>
        <select
          aria-label="Filter by status"
          className="field"
          value={params.get('status') ?? ''}
          onChange={(event) => setParam('status', event.target.value)}
        >
          <option value="">All statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by priority"
          className="field"
          value={params.get('priority') ?? ''}
          onChange={(event) => setParam('priority', event.target.value)}
        >
          <option value="">All priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort tasks"
          className="field col-span-2 lg:col-span-1"
          value={params.get('sort') ?? ''}
          onChange={(event) => setParam('sort', event.target.value)}
        >
          <option value="">Newest first</option>
          <option value="dueDate">Earliest due date</option>
          <option value="priority">Highest priority</option>
        </select>
      </div>
      <div className="my-2 flex min-h-10 items-center justify-between gap-4 text-sm">
        <label className="flex min-h-10 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-brand"
            checked={params.get('overdue') === 'true'}
            onChange={(event) => setParam('overdue', event.target.checked ? 'true' : '')}
          />
          Overdue only
        </label>
        {hasFilters && (
          <button type="button" className="btn text-brand hover:bg-brand-soft" onClick={() => setParams({})}>
            Clear filters
          </button>
        )}
      </div>

      {error ? (
        <ErrorPanel error={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Loading tasks…" />
      ) : data.data.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="font-semibold">{hasFilters ? 'No tasks match these filters' : 'No tasks yet'}</p>
          <p className="mt-1 text-sm text-muted">
            {hasFilters
              ? 'Try a different search or clear the filters.'
              : 'Create your first task to get started.'}
          </p>
        </div>
      ) : (
        <div aria-busy={loading}>
          <TaskList
            tasks={data.data}
            onEdit={(task) => setModal({ type: 'edit', task })}
            onDelete={(task) => setModal({ type: 'delete', task })}
          />
          <Pager pagination={data.pagination} onPage={(page) => setParam('page', String(page))} />
        </div>
      )}

      {modal?.type === 'create' && <TaskFormModal onClose={() => setModal(null)} onSaved={closeAndReload} />}
      {modal?.type === 'edit' && (
        <TaskFormModal task={modal.task} onClose={() => setModal(null)} onSaved={closeAndReload} />
      )}
      {modal?.type === 'delete' && (
        <DeleteTaskModal task={modal.task} onClose={() => setModal(null)} onDeleted={closeAndReload} />
      )}
    </>
  );
}
