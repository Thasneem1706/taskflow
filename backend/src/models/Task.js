import mongoose from 'mongoose';
import { dayFromToday } from '../utils/dates.js';

export const TASK_STATUSES = ['todo', 'in-progress', 'in-review', 'done'];
// Ordered from least to most important; sorting by priority relies on this order.
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const taskSchema = new mongoose.Schema(
  {
    // The public id (1, 2, 3…) used in URLs and API responses. MongoDB's own _id stays internal.
    // Sparse, so tasks still waiting for a number don't clash on the unique index.
    number: { type: Number, required: true, unique: true, sparse: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: TASK_STATUSES, default: 'todo', index: true },
    priority: { type: String, enum: TASK_PRIORITIES, default: 'medium', index: true },
    // Calendar day as YYYY-MM-DD, or null when there is no deadline.
    dueDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null, index: true },
    // Null, or missing on tasks created before assignment existed, means unassigned.
    assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember', default: null },
  },
  {
    timestamps: true,
    id: false, // replaced by the `id` virtual below
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id; // `id` is exposed instead
        delete ret.number;
        return ret;
      },
    },
  },
);

taskSchema.virtual('id').get(function id() {
  return this.number;
});

taskSchema.virtual('isOverdue').get(function isOverdue() {
  return Boolean(this.dueDate) && this.status !== 'done' && this.dueDate < dayFromToday();
});

/** The assigned team member. Only filled in when a query populates it. */
taskSchema.virtual('assignee', {
  ref: 'TeamMember',
  localField: 'assigneeId',
  foreignField: '_id',
  justOne: true,
});

export const Task =mongoose.model('Task', taskSchema);
