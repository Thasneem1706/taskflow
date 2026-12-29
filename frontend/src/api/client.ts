import type { Task, TaskInput, TeamMember, TeamMemberInput } from '../types';

interface ErrorBody {
  error?: { message?: string; details?: { field: string; message: string }[] };
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const UNREACHABLE = 'Can’t reach the server. Check that the backend is running, then try again.';

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  }

  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as ErrorBody | null)?.error;
    // The dev proxy answers with a non-JSON 5xx when the backend is down.
    if (!error) throw new ApiError(response.status, UNREACHABLE);
    throw new ApiError(
      response.status,
      error.message ?? 'Something went wrong.',
      Object.fromEntries((error.details ?? []).map((detail) => [detail.field, detail.message])),
    );
  }
  return body as T;
}

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, 'Something went wrong. Try again.');
}

export const createTask = (input: TaskInput) =>
  request<{ data: Task }>('/tasks', { method: 'POST', body: JSON.stringify(input) });

export const updateTask = (id: number, changes: Partial<TaskInput>) =>
  request<{ data: Task }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });

export const deleteTask = (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' });

export const createTeamMember = (input: TeamMemberInput) =>
  request<{ data: TeamMember }>('/team-members', { method: 'POST', body: JSON.stringify(input) });

export const updateTeamMember = (id: string, changes: Partial<TeamMemberInput>) =>
  request<{ data: TeamMember }>(`/team-members/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });

export const deleteTeamMember = (id: string) => request<void>(`/team-members/${id}`, { method: 'DELETE' });
