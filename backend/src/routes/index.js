import { Router } from 'express';
import mongoose from 'mongoose';
import { getDashboard } from '../controllers/dashboardController.js';
import { listTeamMembers } from '../controllers/teamMemberController.js';
import taskRoutes from './taskRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database unavailable' });
});
router.get('/dashboard', getDashboard);
router.get('/team-members', listTeamMembers);
router.use('/tasks', taskRoutes);

export default router;
