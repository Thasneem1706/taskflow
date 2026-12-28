import { SeedRecord } from '../models/SeedRecord.js';
import { Task } from '../models/Task.js';
import { TeamMember } from '../models/TeamMember.js';
import { buildSampleTasks, sampleTeamMembers } from './sampleData.js';

/**
 * Creates a sample data set once per database.
 *
 * Two safeguards prevent duplicates:
 *  - a SeedRecord marks the set as done, so restarts skip it and samples the
 *    user edited or deleted are left alone;
 *  - inserts are upserts on a stable key, so a run that was interrupted before
 *    the record was written can safely be repeated.
 */
async function seedOnce(name, Model, key, documents) {
  if (await SeedRecord.exists({ _id: name })) {
    console.log(`Sample ${name}: already created, skipping`);
    return;
  }

  const result = await Model.bulkWrite(
    documents.map(({ [key]: keyValue, ...rest }) => ({
      updateOne: {
        filter: { [key]: keyValue },
        update: { $setOnInsert: rest },
        upsert: true,
        timestamps: false, // the sample data supplies its own
      },
    })),
  );
  await SeedRecord.updateOne({ _id: name }, { completedAt: new Date() }, { upsert: true });
  console.log(`Sample ${name}: created ${result.upsertedCount}`);
}

export async function seedDatabase() {
  // Make sure the unique email index exists before inserting.
  await TeamMember.init();
  await seedOnce('tasks', Task, '_id', buildSampleTasks());
  await seedOnce('team members', TeamMember, 'email', sampleTeamMembers);
}
