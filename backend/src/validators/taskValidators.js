import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { OBJECT_ID } from './common.js';

const INVALID_ASSIGNEE = 'Assignee must be a valid team member id or null';

const fields = {
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string('Description must be text')
    .trim()
    .max(2000, 'Description must be at most 2000 characters'),
  status: z.enum(TASK_STATUSES, `Status must be one of: ${TASK_STATUSES.join(', ')}`),
  priority: z.enum(TASK_PRIORITIES, `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),
  dueDate: z.iso.date('Due date must be a valid date (YYYY-MM-DD)').nullable(),
  assigneeId: z.string(INVALID_ASSIGNEE).regex(OBJECT_ID, INVALID_ASSIGNEE).nullable(),
};

// Omitted optional fields get their defaults from the Mongoose model.
export const createTaskSchema = z.strictObject({
  title: fields.title,
  description: fields.description.optional(),
  status: fields.status.optional(),
  priority: fields.priority.optional(),
  dueDate: fields.dueDate.optional(),
  assigneeId: fields.assigneeId.optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

export const taskIdSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d{0,8}$/, 'Invalid task id')
    .transform(Number),
});

export const listTasksSchema = z.object({
  status: fields.status.optional(),
  priority: fields.priority.optional(),
  search: z.string().trim().max(120).optional(),
  overdue: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
  sort: z.enum(['newest', 'dueDate', 'priority']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
