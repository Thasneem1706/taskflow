import mongoose from 'mongoose';

/** Remembers which sample data sets were already created in this database. */
const seedRecordSchema = new mongoose.Schema(
  { _id: String, completedAt: { type: Date, required: true } },
  { versionKey: false },
);

export const SeedRecord = mongoose.model('SeedRecord', seedRecordSchema);
