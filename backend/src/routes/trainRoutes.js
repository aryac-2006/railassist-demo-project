import { Router } from 'express';
import { db } from '../db/store.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { stationCode, q = '', status = '' } = req.query;
    const filter = stationCode ? { stationCode: String(stationCode).toUpperCase() } : {};
    let trains = await db.trains.find(filter, { minutesToDeparture: 1 });
    if (status) trains = trains.filter((t) => t.status === status);
    if (q) {
      const term = String(q).toLowerCase();
      trains = trains.filter(
        (t) =>
          t.trainNumber.toLowerCase().includes(term) ||
          t.name.toLowerCase().includes(term) ||
          t.origin.toLowerCase().includes(term) ||
          t.destination.toLowerCase().includes(term) ||
          t.platformCode.toLowerCase().includes(term)
      );
    }
    return res.json({
      success: true,
      isSampleData: true,
      disclaimer: 'Demonstration schedule data. Connect an authorized railway API for live train running status.',
      trains,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
