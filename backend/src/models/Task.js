import mongoose from 'mongoose';
import { dayFromToday } from '../utils/dates.js';

export const TASK_STATUSES = ['todo', 'in-progress', 'in-review', 'done'];
// Ordered from least to most important; sorting by priority relies on this order.
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: TASK_STATUSES, default: 'todo', index: true },
    priority: { type: String, enum: TASK_PRIORITIES, default: 'medium', index: true },
    // Calendar day as YYYY-MM-DD, or null when there is no deadline.
    dueDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id; // `id` is exposed instead
        return ret;
      },
    },
  },
);

taskSchema.virtual('isOverdue').get(function isOverdue() {
  return Boolean(this.dueDate) && this.status !== 'done' && this.dueDate < dayFromToday();
});

export const Task = mongoose.model('Task', taskSchema);
