import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { app } from './app.js';
import { seedDatabase } from './seed/index.js';
import { assignMissingTaskNumbers } from './services/taskNumberService.js';

function listen() {
  return new Promise((resolve, reject) => {
    const server = app.listen(env.PORT, env.HOST);
    server.once('listening', () => resolve(server));
    server.once('error', reject);
  });
}

function explain(error) {
  if (error.name === 'MongooseServerSelectionError') {
    return `Could not reach MongoDB: ${error.message}\nCheck that the MongoDB service is running and that MONGODB_URI in backend/.env is correct.`;
  }
  if (error.code === 'EADDRINUSE') {
    return `Port ${env.PORT} is already in use. Stop the other process or change PORT in backend/.env.`;
  }
  return error;
}

try {
  await connectDatabase();
  await seedDatabase();
  await assignMissingTaskNumbers();
  const server = await listen();
  console.log(`API listening on http://${env.HOST}:${env.PORT}/api`);

  const shutdown = () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
    server.closeIdleConnections();
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error('Startup failed.');
  console.error(explain(error));
  process.exit(1);
}
