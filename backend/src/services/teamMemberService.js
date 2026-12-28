import { TeamMember } from '../models/TeamMember.js';

export async function listTeamMembers() {
  return TeamMember.find().sort({ name: 1 });
}
