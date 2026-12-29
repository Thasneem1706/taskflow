import { deleteTask } from '../api/client';
import type { Task } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

export function DeleteTaskModal({
  task,
  onClose,
  onDeleted,
}: {
  task: Task;
  onClose: () => void;
  onDeleted: () => void;
}) {
  return (
    <ConfirmDeleteModal
      title="Delete this task?"
      confirmLabel="Delete task"
      remove={() => deleteTask(task.id)}
      onClose={onClose}
      onDeleted={onDeleted}
    >
      “{task.title}” will be permanently deleted. You can’t undo this.
    </ConfirmDeleteModal>
  );
}
