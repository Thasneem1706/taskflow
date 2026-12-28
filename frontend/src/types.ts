export const TASK_STATUSES = ['todo', 'in-progress', 'in-review', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Calendar day as YYYY-MM-DD */
  dueDate: string | null;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'dueDate'>;

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
}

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
