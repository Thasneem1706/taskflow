import mongoose from 'mongoose';

// Each test file runs in its own process and gets its own throwaway database, so your real
// data is never touched. This must be set before the app is imported, because
// config/env.js reads it on load.
const TEST_DATABASE = `taskflow_test_${process.pid}`;
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/${TEST_DATABASE}`;

const { connectDatabase, disconnectDatabase } = await import('../src/config/db.js');
const { app } = await import('../src/app.js');
export const { Task } = await import('../src/models/Task.js');
export const { TeamMember } = await import('../src/models/TeamMember.js');

export const UNKNOWN_ID = 'ffffffffffffffffffffffff';
export const UNKNOWN_TASK_ID = 999999;
let server;

export async function startApi() {
  await connectDatabase();
  await TeamMember.init(); // builds the unique email index
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
}

export async function stopApi() {
  server?.close();
  if (mongoose.connection.name === TEST_DATABASE) await mongoose.connection.dropDatabase();
  await disconnectDatabase();
}

export async function api(method, path, body) {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
}
