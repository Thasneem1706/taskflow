import { Task } from '../models/Task.js';
import { TeamMember } from '../models/TeamMember.js';
import { ApiError } from '../utils/ApiError.js';

const MONGO_DUPLICATE_KEY = 11000;

/** Turns a violation of the unique email index into an error the form can show. */
async function withUniqueEmail(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code !== MONGO_DUPLICATE_KEY) throw error;
    throw new ApiError(409, 'Email already in use', [
      { field: 'email', message: 'Another team member already uses this email' },
    ]);
  }
}

export async function listTeamMembers() {
  return TeamMember.find().sort({ name: 1 });
}

export async function teamMemberExists(id) {
  return (await TeamMember.exists({ _id: id })) !== null;
}

export async function createTeamMember(data) {
  return withUniqueEmail(() => TeamMember.create(data));
}

export async function updateTeamMember(id, changes) {
  const member = await withUniqueEmail(() =>
    TeamMember.findByIdAndUpdate(
      id,
      { $set: changes },
      { returnDocument: 'after', runValidators: true },
    ),
  );
  if (!member) throw new ApiError(404, 'Team member not found');
  return member;
}

/** Deletes a member and unassigns their tasks; the tasks themselves are kept. */
export async function deleteTeamMember(id) {
  const member = await TeamMember.findByIdAndDelete(id);
  if (!member) throw new ApiError(404, 'Team member not found');
  await Task.updateMany({ assigneeId: id }, { $set: { assigneeId: null } });
}
