import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { api, startApi, stopApi, Task, UNKNOWN_TASK_ID } from './helpers.js';

const { Counter } = await import('../src/models/Counter.js');
const { seedDatabase } = await import('../src/seed/index.js');
const { assignMissingTaskNumbers } = await import('../src/services/taskNumberService.js');

const create = async (title) => (await api('POST', '/tasks', { title })).body.data;
const stored = () => Task.collection.find().sort({ number: 1 }).toArray();

before(startApi);
beforeEach(() => Promise.all([Task.deleteMany(), Counter.deleteMany()]));
after(stopApi);

test('new tasks are numbered 1, 2, 3 and deleted numbers are not reused', async () => {
  assert.equal((await create('First')).id, 1);
  assert.equal((await create('Second')).id, 2);
  assert.equal((await api('GET', '/tasks/2')).body.data.title, 'Second');
  await api('DELETE', '/tasks/2');
  assert.equal((await create('Third')).id, 3);
});

test('tasks created at the same time get different numbers', async () => {
  const tasks = await Promise.all(Array.from({ length: 20 }, (_, index) => create(`Task ${index}`)));
  assert.equal(new Set(tasks.map((task) => task.id)).size, 20);
});

test('existing tasks are numbered once, in order, without other changes', async () => {
  await seedDatabase();
  const original = await Task.collection.find().sort({ _id: 1 }).toArray();
  await assignMissingTaskNumbers();

  const numbered = await stored();
  assert.deepEqual(numbered.map((task) => task.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(numbered.map(({ number, ...rest }) => rest), original);

  await assignMissingTaskNumbers();
  assert.deepEqual(await stored(), numbered);
  assert.equal((await create('Next')).id, 13);
});

test('numbering continues after the highest number if the counter is lost', async () => {
  await create('First');
  await create('Second');
  await Counter.deleteMany();
  await assignMissingTaskNumbers();
  assert.equal((await create('Third')).id, 3);
});

test('the id is read-only, and bad or unknown ids are rejected', async () => {
  const { id } = await create('First');
  assert.equal((await api('PATCH', `/tasks/${id}`, { number: 7 })).status, 400);
  assert.equal((await api('PATCH', `/tasks/${id}`, { id: 7 })).status, 400);
  for (const bad of ['0', '-1', '1.5', 'abc', '1e3', '5eed00000000000000000003']) {
    assert.equal((await api('GET', `/tasks/${bad}`)).status, 400, bad);
  }
  assert.equal((await api('GET', `/tasks/${UNKNOWN_TASK_ID}`)).status, 404);
});
