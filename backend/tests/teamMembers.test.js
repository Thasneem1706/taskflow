import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { api, startApi, stopApi, Task, TeamMember, UNKNOWN_ID } from './helpers.js';

const AMARA = {
  name: 'Amara Okafor',
  email: 'amara@example.com',
  role: 'Product Manager',
  department: 'Product',
};
const DANIEL = { ...AMARA, name: 'Daniel Reyes', email: 'daniel@example.com' };

async function createMember(fields) {
  const { status, body } = await api('POST', '/team-members', fields);
  assert.equal(status, 201);
  return body.data;
}

const errorFields = ({ body }) => body.error.details.map((detail) => detail.field).sort();

before(startApi);
beforeEach(() => Promise.all([Task.deleteMany(), TeamMember.deleteMany()]));
after(stopApi);

test('adds, lists, updates and deletes a member', async () => {
  const daniel = await createMember(DANIEL);
  const amara = await createMember({ ...AMARA, email: ' Amara@Example.com ', location: 'Lagos' });
  assert.equal(amara.email, 'amara@example.com');
  assert.equal(amara.location, 'Lagos');
  assert.equal(daniel.location, '');

  const list = await api('GET', '/team-members');
  assert.deepEqual(list.body.data.map((member) => member.name), ['Amara Okafor', 'Daniel Reyes']);

  const updated = await api('PATCH', `/team-members/${amara.id}`, { role: 'Director', location: '' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.role, 'Director');
  assert.equal(updated.body.data.location, '');
  assert.equal(updated.body.data.name, 'Amara Okafor');

  assert.equal((await api('DELETE', `/team-members/${amara.id}`)).status, 204);
  assert.equal((await api('GET', '/team-members')).body.data.length, 1);
});

test('rejects missing and invalid fields', async () => {
  const empty = await api('POST', '/team-members', { name: ' ', email: '', role: '', department: '' });
  assert.equal(empty.status, 400);
  assert.deepEqual(errorFields(empty), ['department', 'email', 'name', 'role']);

  assert.deepEqual(errorFields(await api('POST', '/team-members', { ...AMARA, email: 'nope' })), ['email']);
  assert.deepEqual(errorFields(await api('POST', '/team-members', { ...AMARA, name: 'x'.repeat(81) })), ['name']);
  assert.equal((await api('POST', '/team-members', { ...AMARA, admin: true })).status, 400);
  assert.equal(await TeamMember.countDocuments(), 0);
});

test('rejects an email that another member uses', async () => {
  await createMember(AMARA);
  const daniel = await createMember(DANIEL);

  const created = await api('POST', '/team-members', { ...DANIEL, email: 'AMARA@example.com' });
  const updated = await api('PATCH', `/team-members/${daniel.id}`, { email: AMARA.email });
  for (const response of [created, updated]) {
    assert.equal(response.status, 409);
    assert.deepEqual(errorFields(response), ['email']);
  }
  // Saving the form without changing the email is fine.
  assert.equal((await api('PATCH', `/team-members/${daniel.id}`, DANIEL)).status, 200);
});

test('unknown and malformed ids', async () => {
  assert.equal((await api('PATCH', `/team-members/${UNKNOWN_ID}`, { role: 'X' })).status, 404);
  assert.equal((await api('DELETE', `/team-members/${UNKNOWN_ID}`)).status, 404);
  assert.equal((await api('DELETE', '/team-members/nope')).status, 400);
});

test('deleting a member unassigns only their tasks and keeps the tasks', async () => {
  const amara = await createMember(AMARA);
  const daniel = await createMember(DANIEL);
  const mine = (await api('POST', '/tasks', { title: 'Amara task', assigneeId: amara.id })).body.data;
  const other = (await api('POST', '/tasks', { title: 'Daniel task', assigneeId: daniel.id })).body.data;

  await api('DELETE', `/team-members/${amara.id}`);

  const unassigned = (await api('GET', `/tasks/${mine.id}`)).body.data;
  assert.equal(unassigned.assigneeId, null);
  assert.equal(unassigned.assignee, null);
  assert.equal((await api('GET', `/tasks/${other.id}`)).body.data.assignee.name, 'Daniel Reyes');
});
