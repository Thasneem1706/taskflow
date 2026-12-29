import { Task, TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { dayFromToday } from '../utils/dates.js';
import { WITH_ASSIGNEE } from './taskService.js';

const DUE_SOON_DAYS = 7;

async function countBy(field, values) {
  const groups = await Task.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const counts = new Map(groups.map((group) => [group._id, group.count]));
  return Object.fromEntries(values.map((value) => [value, counts.get(value) ?? 0]));
}

export async function getDashboard() {
  const today = dayFromToday();
  const soon = dayFromToday(DUE_SOON_DAYS);
  const open = { status: { $ne: 'done' } };

  const [byStatus, byPriority, overdue, dueSoon, needsAttention, recentlyUpdated] =
    await Promise.all([
      countBy('status', TASK_STATUSES),
      countBy('priority', TASK_PRIORITIES),
      Task.countDocuments({ ...open, dueDate: { $ne: null, $lt: today } }),
      Task.countDocuments({ ...open, dueDate: { $gte: today, $lte: soon } }),
      Task.find({ ...open, dueDate: { $ne: null, $lte: soon } })
        .sort({ dueDate: 1, _id: 1 })
        .limit(5)
        .populate(WITH_ASSIGNEE),
      Task.find().sort({ updatedAt: -1, _id: -1 }).limit(5).populate(WITH_ASSIGNEE),
    ]);

  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);

  return {
    stats: {
      total,
      byStatus,
      byPriority,
      overdue,
      dueSoon,
      completionRate: total === 0 ? 0 : Math.round((byStatus.done / total) * 100),
    },
    needsAttention,
    recentlyUpdated,
  };
}
