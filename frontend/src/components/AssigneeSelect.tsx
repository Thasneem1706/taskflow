import type { ComponentProps } from 'react';
import { useFetch } from '../hooks/useFetch';
import type { Task, TeamMember } from '../types';

interface AssigneeSelectProps extends Omit<ComponentProps<'select'>, 'value' | 'onChange' | 'children'> {
  value: string | null;
  /** The saved assignee, shown until the member list has loaded. */
  current: Task['assignee'];
  onChange: (assigneeId: string | null) => void;
}

export function AssigneeSelect({ value, current, onChange, disabled, ...props }: AssigneeSelectProps) {
  const { data, error, reload } = useFetch<{ data: TeamMember[] }>('/team-members');
  const members = data?.data ?? (current ? [current] : []);
  // Without a matching option the browser would wrongly show "Unassigned".
  const isUnknown = value !== null && !members.some((member) => member.id === value);

  return (
    <>
      <select
        {...props}
        value={value ?? ''}
        disabled={disabled || !data}
        onChange={(event) => onChange(event.target.value || null)}
      >
        <option value="">Unassigned</option>
        {isUnknown && <option value={value}>Unknown member</option>}
        {members.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name} ({member.role})
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          Couldn’t load team members.{' '}
          <button type="button" className="font-semibold underline" onClick={reload}>
            Try again
          </button>
        </p>
      )}
    </>
  );
}
