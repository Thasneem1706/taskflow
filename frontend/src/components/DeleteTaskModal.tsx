import { useState } from 'react';
import { deleteTask, toApiError } from '../api/client';
import type { Task } from '../types';
import { InlineError } from './Feedback';
import { Modal } from './Modal';

export function DeleteTaskModal({
  task,
  onClose,
  onDeleted,
}: {
  task: Task;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteTask(task.id);
      onDeleted();
    } catch (caught) {
      const apiError = toApiError(caught);
      // Already removed elsewhere: the outcome is what was asked for.
      if (apiError.status === 404) return onDeleted();
      setError(apiError.message);
      setDeleting(false);
    }
  }

  return (
    <Modal title="Delete this task?" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm break-words text-muted">
          “{task.title}” will be permanently deleted. You can’t undo this.
        </p>
        {error && <InlineError>{error}</InlineError>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" disabled={deleting} onClick={handleDelete}>
            {deleting ? 'Deleting…' : 'Delete task'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
