import type { ReactNode } from 'react';
import type { ApiError } from '../api/client';

export function Loading({ label }: { label: string }) {
  return (
    <p role="status" className="py-16 text-center text-sm text-muted">
      {label}
    </p>
  );
}

export function ErrorPanel({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div role="alert" className="panel flex flex-col items-center gap-4 px-6 py-12 text-center">
      <div>
        <p className="font-semibold">{error.message}</p>
        {Object.entries(error.fieldErrors).map(([field, message]) => (
          <p key={field} className="mt-1 text-sm text-muted">
            {message}
          </p>
        ))}
      </div>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function InlineError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
      {children}
    </p>
  );
}
