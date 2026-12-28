import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);
