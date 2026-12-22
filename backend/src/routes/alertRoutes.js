import { Router } from 'express';
import { db } from '../db/store.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { stationCode, active = 'true' } = req.query;
    const filter = {};
    if (stationCode) filter.stationCode = String(stationCode).toUpperCase();
    if (active === 'true') filter.active = true;
    const alerts = await db.alerts.find(filter, { createdAt: -1 });
    return res.json({ success: true, alerts });
  } catch (err) {
    return next(err);
  }
});

router.get('/notifications', async (req, res, next) => {
  try {
    const { stationCode } = req.query;
    const filter = stationCode ? { stationCode: String(stationCode).toUpperCase() } : {};
    const notifications = await db.notifications.find(filter, { createdAt: -1 });
    return res.json({ success: true, notifications: notifications.slice(0, 30) });
  } catch (err) {
    return next(err);
  }
});

export default router;
