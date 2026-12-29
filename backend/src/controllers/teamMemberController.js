import * as teamMemberService from '../services/teamMemberService.js';

export async function listTeamMembers(_req, res) {
  res.json({ data: await teamMemberService.listTeamMembers() });
}

export async function createTeamMember(req, res) {
  res.status(201).json({ data: await teamMemberService.createTeamMember(req.validated.body) });
}

export async function updateTeamMember(req, res) {
  const { params, body } = req.validated;
  res.json({ data: await teamMemberService.updateTeamMember(params.id, body) });
}

export async function deleteTeamMember(req, res) {
  await teamMemberService.deleteTeamMember(req.validated.params.id);
  res.status(204).end();
}
