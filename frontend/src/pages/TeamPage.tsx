import { Mail, MapPin } from 'lucide-react';
import { ErrorPanel, Loading } from '../components/Feedback';
import { PageHeader } from '../components/PageHeader';
import { useFetch } from '../hooks/useFetch';
import type { TeamMember } from '../types';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <li className="panel p-5">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark"
        >
          {initials(member.name)}
        </span>
        <div className="min-w-0">
          <h2 className="font-bold break-words">{member.name}</h2>
          <p className="text-sm text-muted">
            {member.role}, {member.department}
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2 text-sm">
        <a href={`mailto:${member.email}`} className="flex items-center gap-2 hover:text-brand hover:underline">
          <Mail aria-hidden className="size-4 shrink-0 text-muted" />
          <span className="min-w-0 break-words">{member.email}</span>
        </a>
        {member.location && (
          <p className="flex items-center gap-2">
            <MapPin aria-hidden className="size-4 shrink-0 text-muted" />
            {member.location}
          </p>
        )}
      </div>
    </li>
  );
}

export function TeamPage() {
  const { data, error, reload } = useFetch<{ data: TeamMember[] }>('/team-members');

  return (
    <>
      <PageHeader title="Team" subtitle={data ? `${data.data.length} ${data.data.length === 1 ? 'member' : 'members'}` : undefined} />
      {error ? (
        <ErrorPanel error={error} onRetry={reload} />
      ) : data ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.data.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </ul>
      ) : (
        <Loading label="Loading team members…" />
      )}
    </>
  );
}
