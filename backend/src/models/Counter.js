import mongoose from 'mongoose';

/** Remembers the last number handed out in a sequence, so numbers are never reused. */
const counterSchema = new mongoose.Schema(
  { _id: String, value: { type: Number, default: 0 } },
  { versionKey: false },
);

export const Counter = mongoose.model('Counter', counterSchema);
