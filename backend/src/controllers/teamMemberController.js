import * as teamMemberService from '../services/teamMemberService.js';

export async function listTeamMembers(_req, res) {
  res.json({ data: await teamMemberService.listTeamMembers() });
}
