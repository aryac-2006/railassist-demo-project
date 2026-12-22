import { Router } from 'express';
import authRoutes from './authRoutes.js';
import stationRoutes from './stationRoutes.js';
import navigationRoutes from './navigationRoutes.js';
import trainRoutes from './trainRoutes.js';
import alertRoutes from './alertRoutes.js';
import emergencyRoutes from './emergencyRoutes.js';
import adminRoutes from './adminRoutes.js';
import { getDbState } from '../db/connection.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'RailAssist API',
    status: 'ok',
    database: getDbState(),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/stations', stationRoutes);
router.use('/navigation', navigationRoutes);
router.use('/trains', trainRoutes);
router.use('/alerts', alertRoutes);
router.use('/emergencies', emergencyRoutes);
router.use('/admin', adminRoutes);

export default router;
