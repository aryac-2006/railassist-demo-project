import { Router } from 'express';
import { db } from '../db/store.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const stations = await db.stations.find({ isActive: true }, { name: 1 });
    return res.json({ success: true, stations });
  } catch (err) {
    return next(err);
  }
});

router.get('/:code', async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const station = await db.stations.findOne({ code });
    if (!station) {
      return res.status(404).json({ success: false, message: `Station ${code} not found.` });
    }
    const [platforms, facilities, nodes, edges, blockedPaths, trains, alerts] = await Promise.all([
      db.platforms.find({ stationCode: code }, { number: 1 }),
      db.facilities.find({ stationCode: code }, { name: 1 }),
      db.nodes.find({ stationCode: code }, { label: 1 }),
      db.edges.find({ stationCode: code }),
      db.blockedPaths.find({ stationCode: code, active: true }, { blockedAt: -1 }),
      db.trains.find({ stationCode: code }, { minutesToDeparture: 1 }),
      db.alerts.find({ stationCode: code, active: true }, { createdAt: -1 }),
    ]);

    return res.json({
      success: true,
      station,
      platforms,
      facilities,
      nodes,
      edges,
      blockedPaths,
      trains,
      alerts,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:code/facilities', async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const { q = '', type = '', accessible = '' } = req.query;
    let facilities = await db.facilities.find({ stationCode: code }, { name: 1 });
    if (type) facilities = facilities.filter((f) => f.type === type);
    if (accessible === 'true') facilities = facilities.filter((f) => f.isAccessible);
    if (q) {
      const term = String(q).toLowerCase();
      facilities = facilities.filter(
        (f) =>
          f.name.toLowerCase().includes(term) ||
          (f.nameHi || '').toLowerCase().includes(term) ||
          (f.nameMr || '').toLowerCase().includes(term) ||
          f.type.toLowerCase().includes(term) ||
          (f.description || '').toLowerCase().includes(term)
      );
    }
    return res.json({ success: true, facilities });
  } catch (err) {
    return next(err);
  }
});

router.get('/:code/platforms', async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const platforms = await db.platforms.find({ stationCode: code }, { number: 1 });
    return res.json({ success: true, platforms });
  } catch (err) {
    return next(err);
  }
});

router.get('/:code/checkpoints', async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const nodes = await db.nodes.find({ stationCode: code, isQrCheckpoint: true }, { label: 1 });
    return res.json({ success: true, checkpoints: nodes });
  } catch (err) {
    return next(err);
  }
});

router.get('/qr/:qrCode', async (req, res, next) => {
  try {
    const code = req.params.qrCode.trim().toUpperCase();
    const node = await db.nodes.findOne({ qrCode: code });
    if (!node) {
      return res.status(404).json({ success: false, message: `QR checkpoint "${code}" was not recognized.` });
    }
    const station = await db.stations.findOne({ code: node.stationCode });
    return res.json({ success: true, node, station });
  } catch (err) {
    return next(err);
  }
});

export default router;
