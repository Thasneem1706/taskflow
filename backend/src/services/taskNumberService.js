import { Counter } from '../models/Counter.js';
import { Task } from '../models/Task.js';

const SEQUENCE = { _id: 'tasks' };

/** Atomic, so tasks created at the same moment still get different numbers. */
export async function nextTaskNumber() {
  const counter = await Counter.findOneAndUpdate(
    SEQUENCE,
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' },
  );
  return counter.value;
}

/** Numbers every task that has none: new sample tasks, and tasks from before numbers existed. */
export async function assignMissingTaskNumbers() {
  // Never continue below a number that is already in use, for example after restoring a backup.
  const highest = await Task.findOne({ number: { $ne: null } }).sort({ number: -1 });
  await Counter.updateOne(SEQUENCE, { $max: { value: highest?.number ?? 0 } }, { upsert: true });

  const unnumbered = await Task.find({ number: null }).sort({ _id: 1 }).select('_id');
  for (const { _id } of unnumbered) {
    // `timestamps: false` keeps "Last updated" unchanged.
    await Task.updateOne({ _id }, { $set: { number: await nextTaskNumber() } }, { timestamps: false });
  }
  if (unnumbered.length > 0) console.log(`Task numbers: assigned ${unnumbered.length}`);
}
