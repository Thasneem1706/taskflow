import { useState, type ReactNode } from 'react';
import { toApiError } from '../api/client';
import { InlineError } from './Feedback';
import { Modal } from './Modal';

export function ConfirmDeleteModal({
  title,
  confirmLabel,
  remove,
  onClose,
  onDeleted,
  children,
}: {
  title: string;
  confirmLabel: string;
  remove: () => Promise<void>;
  onClose: () => void;
  onDeleted: () => void;
  children: ReactNode;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await remove();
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
    <Modal title={title} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm break-words text-muted">{children}</p>
        {error && <InlineError>{error}</InlineError>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" disabled={deleting} onClick={handleDelete}>
            {deleting ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
