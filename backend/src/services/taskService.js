import { Task, TASK_PRIORITIES } from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';
import { dayFromToday } from '../utils/dates.js';

// _id is the final tie-breaker so pagination stays stable.
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  dueDate: { hasNoDueDate: 1, dueDate: 1, _id: -1 },
  priority: { priorityRank: -1, createdAt: -1, _id: -1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildFilter({ status, priority, search, overdue }) {
  const conditions = [];
  if (status) conditions.push({ status });
  if (priority) conditions.push({ priority });
  if (overdue) conditions.push({ status: { $ne: 'done' }, dueDate: { $ne: null, $lt: dayFromToday() } });
  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' };
    conditions.push({ $or: [{ title: pattern }, { description: pattern }] });
  }
  return conditions.length > 0 ? { $and: conditions } : {};
}

export async function listTasks({ sort, page, limit, ...filters }) {
  const filter = buildFilter(filters);
  const total = await Task.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  // Deleting the last task on a page should show the previous page, not an empty one.
  const currentPage = Math.min(page, totalPages);

  const rows = await Task.aggregate([
    { $match: filter },
    {
      $addFields: {
        priorityRank: { $indexOfArray: [TASK_PRIORITIES, '$priority'] },
        hasNoDueDate: { $eq: [{ $ifNull: ['$dueDate', null] }, null] },
      },
    },
    { $sort: SORTS[sort] },
    { $skip: (currentPage - 1) * limit },
    { $limit: limit },
    { $project: { priorityRank: 0, hasNoDueDate: 0 } },
  ]);

  return {
    tasks: rows.map((row) => Task.hydrate(row)),
    pagination: { page: currentPage, limit, total, totalPages },
  };
}

export async function getTask(id) {
  const task = await Task.findById(id);
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

export async function createTask(data) {
  return Task.create(data);
}

export async function updateTask(id, changes) {
  const task = await Task.findByIdAndUpdate(
    id,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  );
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
}

export async function deleteTask(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw new ApiError(404, 'Task not found');
}
