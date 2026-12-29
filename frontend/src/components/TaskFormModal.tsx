import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { createTask, toApiError, updateTask, type ApiError } from '../api/client';
import { PRIORITY_LABELS, STATUS_LABELS } from '../lib/format';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from '../types';
import { AssigneeSelect } from './AssigneeSelect';
import { InlineError } from './Feedback';
import { Modal } from './Modal';

function initialValues(task?: Task): TaskInput {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? 'todo',
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ?? null,
    assigneeId: task?.assigneeId ?? null,
  };
}

/** Creates a task, or edits `task` when one is given. */
export function TaskFormModal({
  task,
  onClose,
  onSaved,
}: {
  task?: Task;
  onClose: () => void;
  onSaved: (task: Task) => void;
}) {
  const [values, setValues] = useState(() => initialValues(task));
  const [error, setError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const formId = useId();

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  // The server validates; its per-field messages are shown next to the inputs.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { data } = task ? await updateTask(task.id, values) : await createTask(values);
      onSaved(data);
    } catch (caught) {
      setError(toApiError(caught));
      setSaving(false);
    }
  }

  const fieldErrors = error?.fieldErrors ?? {};
  const control = (name: keyof TaskInput) => ({
    id: `${formId}-${name}`,
    className: 'field',
    'aria-invalid': name in fieldErrors,
    'aria-describedby': name in fieldErrors ? `${formId}-${name}-error` : undefined,
  });
  const field = (name: keyof TaskInput, label: string, input: ReactNode) => (
    <div>
      <label htmlFor={`${formId}-${name}`} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {input}
      {fieldErrors[name] && (
        <p id={`${formId}-${name}-error`} role="alert" className="mt-1 text-sm text-danger">
          {fieldErrors[name]}
        </p>
      )}
    </div>
  );

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && Object.keys(fieldErrors).length === 0 && <InlineError>{error.message}</InlineError>}

        {field(
          'title',
          'Title',
          <input
            {...control('title')}
            autoFocus
            required
            maxLength={120}
            value={values.title}
            onChange={(event) => set('title', event.target.value)}
          />,
        )}
        {field(
          'description',
          'Description',
          <textarea
            {...control('description')}
            rows={4}
            maxLength={2000}
            value={values.description}
            onChange={(event) => set('description', event.target.value)}
          />,
        )}
        {field(
          'assigneeId',
          'Assignee',
          <AssigneeSelect
            {...control('assigneeId')}
            value={values.assigneeId}
            current={task?.assignee ?? null}
            onChange={(assigneeId) => set('assigneeId', assigneeId)}
          />,
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          {field(
            'status',
            'Status',
            <select
              {...control('status')}
              value={values.status}
              onChange={(event) => set('status', event.target.value as TaskStatus)}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>,
          )}
          {field(
            'priority',
            'Priority',
            <select
              {...control('priority')}
              value={values.priority}
              onChange={(event) => set('priority', event.target.value as TaskPriority)}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>,
          )}
          {field(
            'dueDate',
            'Due date',
            <input
              {...control('dueDate')}
              type="date"
              max="9999-12-31"
              value={values.dueDate ?? ''}
              onChange={(event) => set('dueDate', event.target.value || null)}
            />,
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
