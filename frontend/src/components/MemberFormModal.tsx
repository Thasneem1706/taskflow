import { useId, useState, type FormEvent } from 'react';
import { createTeamMember, toApiError, updateTeamMember, type ApiError } from '../api/client';
import type { TeamMember, TeamMemberInput } from '../types';
import { InlineError } from './Feedback';
import { Modal } from './Modal';

const FIELDS: { name: keyof TeamMemberInput; label: string; type?: string; maxLength: number }[] = [
  { name: 'name', label: 'Name', maxLength: 80 },
  { name: 'email', label: 'Email', type: 'email', maxLength: 254 },
  { name: 'role', label: 'Role', maxLength: 80 },
  { name: 'department', label: 'Department', maxLength: 80 },
  { name: 'location', label: 'Location (optional)', maxLength: 80 },
];

/** Adds a team member, or edits `member` when one is given. */
export function MemberFormModal({
  member,
  onClose,
  onSaved,
}: {
  member?: TeamMember;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState<TeamMemberInput>({
    name: member?.name ?? '',
    email: member?.email ?? '',
    role: member?.role ?? '',
    department: member?.department ?? '',
    location: member?.location ?? '',
  });
  const [error, setError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const formId = useId();
  const fieldErrors = error?.fieldErrors ?? {};

  // The server validates; its per-field messages are shown next to the inputs.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await (member ? updateTeamMember(member.id, values) : createTeamMember(values));
      onSaved();
    } catch (caught) {
      setError(toApiError(caught));
      setSaving(false);
    }
  }

  return (
    <Modal title={member ? 'Edit member' : 'Add member'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && Object.keys(fieldErrors).length === 0 && <InlineError>{error.message}</InlineError>}

        {FIELDS.map(({ name, label, type = 'text', maxLength }, index) => {
          const id = `${formId}-${name}`;
          const message = fieldErrors[name];
          return (
            <div key={name}>
              <label htmlFor={id} className="mb-1 block text-sm font-semibold">
                {label}
              </label>
              <input
                id={id}
                type={type}
                className="field"
                autoFocus={index === 0}
                autoComplete="off"
                maxLength={maxLength}
                value={values[name]}
                onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
                aria-invalid={Boolean(message)}
                aria-describedby={message ? `${id}-error` : undefined}
              />
              {message && (
                <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-danger">
                  {message}
                </p>
              )}
            </div>
          );
        })}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : member ? 'Save changes' : 'Add member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
