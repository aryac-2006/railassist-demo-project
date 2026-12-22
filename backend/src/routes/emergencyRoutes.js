import { Router } from 'express';
import { db } from '../db/store.js';
import { optionalAuth } from '../middleware/auth.js';
import { emitAdminEvent, emitStationEvent } from '../sockets/socketHandler.js';

const router = Router();

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      stationCode = 'PUNE',
      reporterName,
      contactPhone = '',
      category,
      locationNodeKey = '',
      locationLabel,
      description,
      priority,
    } = req.body;

    const validCategories = ['medical', 'security', 'lost_person', 'accessibility_help', 'fire_hazard', 'other'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ success: false, message: 'Please select a valid emergency category.' });
    }
    if (!description || !String(description).trim()) {
      return res.status(400).json({ success: false, message: 'Please describe the emergency or assistance needed.' });
    }
    if (!locationLabel || !String(locationLabel).trim()) {
      return res.status(400).json({ success: false, message: 'Please specify the location inside the station.' });
    }

    const code = String(stationCode).toUpperCase();
    const resolvedPriority =
      priority || (['medical', 'fire_hazard', 'security'].includes(category) ? 'critical' : 'high');

    const report = await db.emergencies.create({
      stationCode: code,
      reporterId: req.user?.id || 'guest',
      reporterName: (reporterName || req.user?.name || 'Anonymous Passenger').trim(),
      contactPhone: String(contactPhone || req.user?.phone || '').trim(),
      category,
      locationNodeKey,
      locationLabel: locationLabel.trim(),
      description: description.trim(),
      status: 'open',
      priority: resolvedPriority,
      adminNotes: '',
    });

    await db.notifications.create({
      userId: null,
      stationCode: code,
      title: `Assistance Report Logged (${category.replace(/_/g, ' ')})`,
      message: `Report recorded for the Station Admin Portal at ${report.locationLabel}.`,
      type: 'emergency',
      severity: resolvedPriority === 'critical' ? 'critical' : 'warning',
      readBy: [],
    });

    emitAdminEvent('emergency:new', report);
    emitStationEvent(code, 'emergency:logged', { id: report._id, category: report.category, locationLabel: report.locationLabel });

    return res.status(201).json({
      success: true,
      report,
      disclaimer:
        'This report has been stored in the RailAssist Admin Portal for demonstration. It is not automatically dispatched to external railway authorities.',
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/mine', optionalAuth, async (req, res, next) => {
  try {
    if (!req.user) return res.json({ success: true, reports: [] });
    const reports = await db.emergencies.find({ reporterId: req.user.id }, { createdAt: -1 });
    return res.json({ success: true, reports });
  } catch (err) {
    return next(err);
  }
});

export default router;
