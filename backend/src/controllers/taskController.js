import * as taskService from '../services/taskService.js';

// Express 5 forwards rejected promises to the error handler, so no try/catch is needed.

export async function listTasks(req, res) {
  const { tasks, pagination } = await taskService.listTasks(req.validated.query);
  res.json({ data: tasks, pagination });
}

export async function getTask(req, res) {
  res.json({ data: await taskService.getTask(req.validated.params.id) });
}

export async function createTask(req, res) {
  const task = await taskService.createTask(req.validated.body);
  res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
}

export async function updateTask(req, res) {
  const { params, body } = req.validated;
  res.json({ data: await taskService.updateTask(params.id, body) });
}

export async function deleteTask(req, res) {
  await taskService.deleteTask(req.validated.params.id);
  res.status(204).end();
}
