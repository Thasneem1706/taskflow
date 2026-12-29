import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import { api, startApi, stopApi, Task, TeamMember, UNKNOWN_ID, UNKNOWN_TASK_ID } from './helpers.js';

const { seedDatabase } = await import('../src/seed/index.js');
const { assignMissingTaskNumbers } = await import('../src/services/taskNumberService.js');

let amara;
let daniel;

async function createTask(fields = {}) {
  const { status, body } = await api('POST', '/tasks', { title: 'Sample task', ...fields });
  assert.equal(status, 201);
  return body.data;
}

function assertAssigneeError({ status, body }) {
  assert.equal(status, 400);
  assert.deepEqual(body.error.details.map((detail) => detail.field), ['assigneeId']);
}

before(async () => {
  await startApi();
  const member = { role: 'Engineer', department: 'Engineering' };
  amara = await TeamMember.create({ ...member, name: 'Amara', email: 'amara@example.com' });
  daniel = await TeamMember.create({ ...member, name: 'Daniel', email: 'daniel@example.com' });
});

beforeEach(() => Task.deleteMany());

after(stopApi);

test('creates, reads, updates and deletes a task', async () => {
  const task = await createTask({ priority: 'high', dueDate: '2030-01-31' });
  assert.equal(task.status, 'todo');

  const updated = await api('PATCH', `/tasks/${task.id}`, { title: 'Renamed', status: 'done' });
  assert.equal(updated.status, 200);

  const { body } = await api('GET', `/tasks/${task.id}`);
  assert.equal(body.data.title, 'Renamed');
  assert.equal(body.data.status, 'done');
  assert.equal(body.data.priority, 'high');
  assert.equal(body.data.dueDate, '2030-01-31');

  assert.equal((await api('DELETE', `/tasks/${task.id}`)).status, 204);
  assert.equal((await api('GET', `/tasks/${task.id}`)).status, 404);
});

test('a new task is unassigned by default', async () => {
  const task = await createTask();
  assert.equal(task.assigneeId, null);
  assert.equal(task.assignee, null);
});

test('assigns on create and stores the reference in MongoDB', async () => {
  const task = await createTask({ assigneeId: amara.id });
  assert.equal(task.assigneeId, amara.id);
  assert.deepEqual(task.assignee, { id: amara.id, name: 'Amara', role: 'Engineer' });

  const stored = await Task.collection.findOne({ number: task.id });
  assert.ok(stored.assigneeId instanceof mongoose.Types.ObjectId);
  assert.equal(stored.assigneeId.toString(), amara.id);
  assert.equal('assignee' in stored, false);
});

test('assigns, changes and removes the assignee', async () => {
  const { id } = await createTask();
  for (const [assigneeId, name] of [
    [amara.id, 'Amara'],
    [daniel.id, 'Daniel'],
    [null, undefined],
  ]) {
    const patched = await api('PATCH', `/tasks/${id}`, { assigneeId });
    assert.equal(patched.status, 200);
    const { body } = await api('GET', `/tasks/${id}`);
    for (const { data } of [patched.body, body]) {
      assert.equal(data.assigneeId, assigneeId);
      assert.equal(data.assignee?.name, name);
    }
  }
});

test('updating other fields keeps the assignee', async () => {
  const { id } = await createTask({ assigneeId: amara.id });
  const { body } = await api('PATCH', `/tasks/${id}`, { title: 'New title' });
  assert.equal(body.data.assignee.name, 'Amara');
});

test('rejects invalid and unknown assignees without changing the task', async () => {
  const { id } = await createTask({ assigneeId: amara.id });
  for (const assigneeId of ['not-an-id', '', 42, UNKNOWN_ID]) {
    assertAssigneeError(await api('PATCH', `/tasks/${id}`, { assigneeId }));
    assertAssigneeError(await api('POST', '/tasks', { title: 'Rejected', assigneeId }));
  }
  assert.equal((await api('GET', `/tasks/${id}`)).body.data.assigneeId, amara.id);
  assert.equal(await Task.countDocuments(), 1);
});

test('the assignee summary itself is read-only', async () => {
  const { id } = await createTask();
  const { status } = await api('PATCH', `/tasks/${id}`, { assignee: { id: amara.id } });
  assert.equal(status, 400);
});

test('assigning an unknown task returns 404', async () => {
  assert.equal((await api('PATCH', `/tasks/${UNKNOWN_TASK_ID}`, { assigneeId: amara.id })).status, 404);
});

test('lists and dashboard include assignees and handle tasks saved before assignment existed', async () => {
  await createTask({ title: 'Assigned', assigneeId: amara.id, dueDate: '2020-01-01' });
  const now = new Date();
  // Written directly so that, like older tasks, it has no assigneeId or number field at all.
  await Task.collection.insertOne({
    title: 'Older task',
    description: '',
    status: 'todo',
    priority: 'low',
    dueDate: '2020-01-02',
    createdAt: now,
    updatedAt: now,
  });
  await assignMissingTaskNumbers();

  const list = (await api('GET', '/tasks')).body.data;
  const dashboard = (await api('GET', '/dashboard')).body.data;
  for (const tasks of [list, dashboard.needsAttention, dashboard.recentlyUpdated]) {
    const byTitle = Object.fromEntries(tasks.map((task) => [task.title, task]));
    assert.equal(byTitle.Assigned.assignee.name, 'Amara');
    assert.equal(byTitle['Older task'].assigneeId, null);
    assert.equal(byTitle['Older task'].assignee, null);
  }
});

test('running the seeder again keeps assignments and adds no duplicates', async () => {
  await seedDatabase();
  await assignMissingTaskNumbers();
  const [first] = (await api('GET', '/tasks')).body.data;
  await api('PATCH', `/tasks/${first.id}`, { assigneeId: daniel.id });

  await seedDatabase();
  assert.equal(await Task.countDocuments(), 12);
  assert.equal((await api('GET', `/tasks/${first.id}`)).body.data.assignee.name, 'Daniel');
});
