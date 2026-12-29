import { Mail, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { deleteTeamMember } from '../api/client';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { ErrorPanel, Loading } from '../components/Feedback';
import { MemberFormModal } from '../components/MemberFormModal';
import { PageHeader } from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import { initials } from '../lib/format';
import { memberColors } from '../lib/memberColors';
import type { TeamMember } from '../types';

type OpenModal = { type: 'create' } | { type: 'edit' | 'delete'; member: TeamMember } | null;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function summary(members: TeamMember[]) {
  const departments = new Set(members.map((member) => member.department.toLowerCase()));
  return `${plural(members.length, 'member')} across ${plural(departments.size, 'department')}`;
}

function MemberCard({
  member,
  color,
  onEdit,
  onDelete,
}: {
  member: TeamMember;
  color?: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="panel flex flex-col p-5">
      <div className="flex flex-1 items-start gap-4">
        <span
          aria-hidden
          className={`flex size-12 shrink-0 items-center justify-center rounded-full font-bold ${color}`}
        >
          {initials(member.name)}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold break-words">{member.name}</h2>
          <p className="text-sm break-words text-muted">{member.role}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="rounded-md bg-hover px-2 py-0.5 font-semibold break-words">{member.department}</span>
            {member.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-3.5 shrink-0" />
                {member.location}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center border-t border-line/60 pt-3">
        <a
          href={`mailto:${member.email}`}
          title={member.email}
          className="mr-auto flex min-h-10 min-w-0 items-center gap-2 text-sm text-muted hover:text-brand hover:underline"
        >
          <Mail aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{member.email}</span>
        </a>
        <button type="button" className="btn-icon shrink-0" aria-label={`Edit ${member.name}`} onClick={onEdit}>
          <Pencil aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          className="btn-icon -mr-2 shrink-0 hover:text-danger"
          aria-label={`Delete ${member.name}`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
    </li>
  );
}

export function TeamPage() {
  const { data, error, reload } = useFetch<{ data: TeamMember[] }>('/team-members');
  const [modal, setModal] = useState<OpenModal>(null);
  const members = data?.data ?? [];
  const colors = memberColors(members);

  function closeAndReload() {
    setModal(null);
    reload();
  }

  return (
    <>
      <PageHeader
        title="Team Members"
        subtitle={members.length > 0 ? summary(members) : undefined}
        action={
          <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'create' })}>
            <Plus aria-hidden className="size-4" /> Add member
          </button>
        }
      />
      {error ? (
        <ErrorPanel error={error} onRetry={reload} />
      ) : !data ? (
        <Loading label="Loading team members…" />
      ) : members.length === 0 ? (
        <div className="panel px-6 py-16 text-center">
          <p className="font-semibold">No team members yet</p>
          <p className="mt-1 text-sm text-muted">Add your first member to start assigning tasks.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              color={colors.get(member.id)}
              onEdit={() => setModal({ type: 'edit', member })}
              onDelete={() => setModal({ type: 'delete', member })}
            />
          ))}
        </ul>
      )}

      {modal?.type === 'create' && <MemberFormModal onClose={() => setModal(null)} onSaved={closeAndReload} />}
      {modal?.type === 'edit' && (
        <MemberFormModal member={modal.member} onClose={() => setModal(null)} onSaved={closeAndReload} />
      )}
      {modal?.type === 'delete' && (
        <ConfirmDeleteModal
          title="Delete this team member?"
          confirmLabel="Delete member"
          remove={() => deleteTeamMember(modal.member.id)}
          onClose={() => setModal(null)}
          onDeleted={closeAndReload}
        >
          {modal.member.name} will be permanently deleted. Any tasks assigned to them will be kept and become
          unassigned. You can’t undo this.
        </ConfirmDeleteModal>
      )}
    </>
  );
}
