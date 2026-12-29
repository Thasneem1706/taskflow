import { Router } from 'express';
import mongoose from 'mongoose';
import { getDashboard } from '../controllers/dashboardController.js';
import taskRoutes from './taskRoutes.js';
import teamMemberRoutes from './teamMemberRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database unavailable' });
});
router.get('/dashboard', getDashboard);
router.use('/tasks', taskRoutes);
router.use('/team-members', teamMemberRoutes);

export default router;
