export const TASK_STATUSES = ['todo', 'in-progress', 'in-review', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  /** 1, 2, 3… */
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Calendar day as YYYY-MM-DD */
  dueDate: string | null;
  /** Null when unassigned */
  assigneeId: string | null;
  /** Read-only summary of the assigned member */
  assignee: Pick<TeamMember, 'id' | 'name' | 'role'> | null;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<
  Task,
  'title' | 'description' | 'status' | 'priority' | 'dueDate' | 'assigneeId'
>;

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
  createdAt: string;
}

export type TeamMemberInput = Pick<TeamMember, 'name' | 'email' | 'role' | 'department' | 'location'>;

export interface TaskListResponse {
  data: Task[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface Dashboard {
  stats: {
    total: number;
    byStatus: Record<TaskStatus, number>;
    byPriority: Record<TaskPriority, number>;
    overdue: number;
    dueSoon: number;
    completionRate: number;
  };
  needsAttention: Task[];
  recentlyUpdated: Task[];
}
