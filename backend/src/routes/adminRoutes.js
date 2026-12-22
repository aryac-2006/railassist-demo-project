import { Router } from 'express';
import { db } from '../db/store.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sanitizeUser } from '../middleware/errorHandler.js';
import { emitStationEvent, emitAdminEvent } from '../sockets/socketHandler.js';

const router = Router();

// Strictly enforce admin authentication & RBAC on all admin endpoints
router.use(authenticate, requireRole('admin'));

// ---- Dashboard Overview & Analytics ----
router.get('/dashboard', async (req, res, next) => {
  try {
    const stationCode = req.query.stationCode ? String(req.query.stationCode).toUpperCase() : null;
    const scFilter = stationCode ? { stationCode } : {};

    const [
      stations,
      platforms,
      facilities,
      nodes,
      edges,
      trains,
      alerts,
      emergencies,
      blockedPaths,
      users,
      history,
    ] = await Promise.all([
      db.stations.find({}),
      db.platforms.find(scFilter),
      db.facilities.find(scFilter),
      db.nodes.find(scFilter),
      db.edges.find(scFilter),
      db.trains.find(scFilter),
      db.alerts.find(scFilter, { createdAt: -1 }),
      db.emergencies.find(scFilter, { createdAt: -1 }),
      db.blockedPaths.find({ ...scFilter, active: true }, { blockedAt: -1 }),
      db.users.find({}),
      db.history.find(scFilter, { createdAt: -1 }),
    ]);

    const openEmergencies = emergencies.filter((e) => e.status === 'open' || e.status === 'in_progress').length;
    const delayedTrains = trains.filter((t) => t.status === 'delayed' || t.status === 'platform_changed').length;
    const accessibleEdges = edges.filter((e) => e.isAccessible).length;
    const accessibleFacilities = facilities.filter((f) => f.isAccessible).length;

    // Group emergencies by category
    const emergencyByCategory = emergencies.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    // Group facilities by type
    const facilitiesByType = facilities.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + 1;
      return acc;
    }, {});

    // Popular destinations from navigation history
    const destCounts = history.reduce((acc, h) => {
      acc[h.toLabel] = (acc[h.toLabel] || 0) + 1;
      return acc;
    }, {});
    const popularDestinations = Object.entries(destCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, count]) => ({ label, count }));

    return res.json({
      success: true,
      stats: {
        totalStations: stations.length,
        totalPlatforms: platforms.length,
        totalFacilities: facilities.length,
        totalNodes: nodes.length,
        totalEdges: edges.length,
        totalTrains: trains.length,
        delayedTrains,
        activeAlerts: alerts.filter((a) => a.active).length,
        blockedPathsCount: blockedPaths.length,
        openEmergencies,
        totalEmergencies: emergencies.length,
        totalUsers: users.length,
        totalNavigations: history.length,
        accessibleRoutesCount: history.filter((h) => h.accessibleOnly).length,
        accessibilityEdgePercent: edges.length ? Math.round((accessibleEdges / edges.length) * 100) : 0,
        accessibilityFacilityPercent: facilities.length
          ? Math.round((accessibleFacilities / facilities.length) * 100)
          : 0,
      },
      analytics: {
        emergencyByCategory,
        facilitiesByType,
        popularDestinations,
      },
      recentEmergencies: emergencies.slice(0, 5),
      recentAlerts: alerts.slice(0, 5),
      activeBlockedPaths: blockedPaths,
    });
  } catch (err) {
    return next(err);
  }
});

// ---- Stations CRUD ----
router.get('/stations', async (_req, res, next) => {
  try {
    const stations = await db.stations.find({}, { name: 1 });
    return res.json({ success: true, stations });
  } catch (err) {
    return next(err);
  }
});

router.post('/stations', async (req, res, next) => {
  try {
    const { code, name, nameHi = '', nameMr = '', city, state, zone = 'Central Railway (CR)', description = '', totalPlatforms = 1 } = req.body;
    if (!code || !name || !city || !state) {
      return res.status(400).json({ success: false, message: 'Code, name, city, and state are required.' });
    }
    const created = await db.stations.create({
      code: String(code).toUpperCase().trim(),
      name: name.trim(),
      nameHi,
      nameMr,
      city: city.trim(),
      state: state.trim(),
      zone,
      description,
      totalPlatforms: Number(totalPlatforms) || 1,
      mapWidth: 1000,
      mapHeight: 620,
      floors: ['ground', 'fob'],
      isActive: true,
      isDemoData: true,
      emergencyHelpline: '139',
      rpfHelpline: '182',
    });
    return res.status(201).json({ success: true, station: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/stations/:id', async (req, res, next) => {
  try {
    const updated = await db.stations.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Station not found.' });
    return res.json({ success: true, station: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/stations/:id', async (req, res, next) => {
  try {
    const removed = await db.stations.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Station not found.' });
    return res.json({ success: true, message: 'Station deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Platforms CRUD ----
router.get('/platforms', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const platforms = await db.platforms.find(filter, { number: 1 });
    return res.json({ success: true, platforms });
  } catch (err) {
    return next(err);
  }
});

router.post('/platforms', async (req, res, next) => {
  try {
    const { stationCode, code, number, name } = req.body;
    if (!stationCode || !code || !number || !name) {
      return res.status(400).json({ success: false, message: 'Station, code, number, and name are required.' });
    }
    const created = await db.platforms.create({
      ...req.body,
      stationCode: String(stationCode).toUpperCase(),
      code: String(code).toUpperCase(),
      number: Number(number),
      nodeKey: req.body.nodeKey || `${String(stationCode).toLowerCase()}-${String(code).toLowerCase()}`,
    });
    return res.status(201).json({ success: true, platform: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/platforms/:id', async (req, res, next) => {
  try {
    const updated = await db.platforms.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Platform not found.' });
    emitStationEvent(updated.stationCode, 'station:updated', { type: 'platform', platform: updated });
    return res.json({ success: true, platform: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/platforms/:id', async (req, res, next) => {
  try {
    const removed = await db.platforms.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Platform not found.' });
    return res.json({ success: true, message: 'Platform deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Facilities CRUD ----
router.get('/facilities', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const facilities = await db.facilities.find(filter, { name: 1 });
    return res.json({ success: true, facilities });
  } catch (err) {
    return next(err);
  }
});

router.post('/facilities', async (req, res, next) => {
  try {
    const { stationCode, name, type, nodeKey } = req.body;
    if (!stationCode || !name || !type || !nodeKey) {
      return res.status(400).json({ success: false, message: 'Station, name, type, and map node are required.' });
    }
    const created = await db.facilities.create({
      ...req.body,
      stationCode: String(stationCode).toUpperCase(),
      facilityKey: req.body.facilityKey || `fac-${Date.now()}`,
      isAccessible: req.body.isAccessible !== false,
      wheelchairFriendly: req.body.wheelchairFriendly !== false,
      status: req.body.status || 'open',
    });
    return res.status(201).json({ success: true, facility: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/facilities/:id', async (req, res, next) => {
  try {
    const updated = await db.facilities.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Facility not found.' });
    return res.json({ success: true, facility: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/facilities/:id', async (req, res, next) => {
  try {
    const removed = await db.facilities.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Facility not found.' });
    return res.json({ success: true, message: 'Facility deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Navigation Nodes & Edges CRUD ----
router.get('/nodes', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const nodes = await db.nodes.find(filter, { label: 1 });
    return res.json({ success: true, nodes });
  } catch (err) {
    return next(err);
  }
});

router.post('/nodes', async (req, res, next) => {
  try {
    const { stationCode, nodeKey, label, type, floor = 'ground', x, y } = req.body;
    if (!stationCode || !nodeKey || !label || !type || x === undefined || y === undefined) {
      return res.status(400).json({ success: false, message: 'Station, key, label, type, x, and y are required.' });
    }
    const created = await db.nodes.create({
      ...req.body,
      stationCode: String(stationCode).toUpperCase(),
      x: Number(x),
      y: Number(y),
      floor,
      isAccessible: req.body.isAccessible !== false,
    });
    return res.status(201).json({ success: true, node: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/nodes/:id', async (req, res, next) => {
  try {
    const updated = await db.nodes.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Node not found.' });
    return res.json({ success: true, node: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/nodes/:id', async (req, res, next) => {
  try {
    const removed = await db.nodes.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Node not found.' });
    return res.json({ success: true, message: 'Node deleted.' });
  } catch (err) {
    return next(err);
  }
});

router.get('/edges', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const edges = await db.edges.find(filter);
    return res.json({ success: true, edges });
  } catch (err) {
    return next(err);
  }
});

router.post('/edges', async (req, res, next) => {
  try {
    const { stationCode, fromNode, toNode, distanceMeters, pathType = 'walkway' } = req.body;
    if (!stationCode || !fromNode || !toNode || !distanceMeters) {
      return res.status(400).json({ success: false, message: 'Station, fromNode, toNode, and distance are required.' });
    }
    const created = await db.edges.create({
      stationCode: String(stationCode).toUpperCase(),
      edgeKey: req.body.edgeKey || `edge-${Date.now()}`,
      fromNode,
      toNode,
      distanceMeters: Number(distanceMeters),
      pathType,
      isAccessible: pathType === 'stairs' || pathType === 'escalator' ? false : req.body.isAccessible !== false,
      bidirectional: req.body.bidirectional !== false,
      estimatedSeconds: Math.round(Number(distanceMeters) / 1.25),
      isBlocked: false,
      blockedReason: '',
    });
    return res.status(201).json({ success: true, edge: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/edges/:id', async (req, res, next) => {
  try {
    const updated = await db.edges.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Edge not found.' });
    return res.json({ success: true, edge: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/edges/:id', async (req, res, next) => {
  try {
    const removed = await db.edges.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Edge not found.' });
    return res.json({ success: true, message: 'Edge deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Block & Unblock Paths (Real-Time Rerouting!) ----
router.get('/blocked-paths', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const blockedPaths = await db.blockedPaths.find(filter, { blockedAt: -1 });
    return res.json({ success: true, blockedPaths });
  } catch (err) {
    return next(err);
  }
});

router.post('/blocked-paths/block', async (req, res, next) => {
  try {
    const { stationCode, edgeKey, reason = 'Temporarily closed for maintenance' } = req.body;
    if (!stationCode || !edgeKey) {
      return res.status(400).json({ success: false, message: 'Station code and edge key are required.' });
    }
    const code = String(stationCode).toUpperCase();
    const edge = await db.edges.findOne({ stationCode: code, edgeKey });
    if (!edge) return res.status(404).json({ success: false, message: 'Navigation path edge not found.' });

    const [fromNode, toNode] = await Promise.all([
      db.nodes.findOne({ nodeKey: edge.fromNode }),
      db.nodes.findOne({ nodeKey: edge.toNode }),
    ]);

    await db.edges.updateOne({ edgeKey }, { isBlocked: true, blockedReason: reason });

    const record = await db.blockedPaths.create({
      stationCode: code,
      edgeKey,
      fromNode: edge.fromNode,
      toNode: edge.toNode,
      fromLabel: fromNode?.label || edge.fromNode,
      toLabel: toNode?.label || edge.toNode,
      reason,
      active: true,
      blockedBy: req.user.name,
      blockedAt: new Date(),
      unblockedAt: null,
    });

    await db.notifications.create({
      userId: null,
      stationCode: code,
      title: `Path Blocked: ${record.fromLabel} ↔ ${record.toLabel}`,
      message: `${reason}. A* navigation will automatically calculate alternate routes.`,
      type: 'path_blocked',
      severity: 'warning',
      readBy: [],
    });

    emitStationEvent(code, 'path:blocked', record);
    return res.status(201).json({ success: true, blockedPath: record });
  } catch (err) {
    return next(err);
  }
});

router.post('/blocked-paths/unblock', async (req, res, next) => {
  try {
    const { stationCode, edgeKey } = req.body;
    const code = String(stationCode).toUpperCase();
    await db.edges.updateOne({ stationCode: code, edgeKey }, { isBlocked: false, blockedReason: '' });
    const active = await db.blockedPaths.find({ stationCode: code, edgeKey, active: true });
    for (const bp of active) {
      await db.blockedPaths.updateById(bp._id, { active: false, unblockedAt: new Date() });
    }
    emitStationEvent(code, 'path:unblocked', { stationCode: code, edgeKey });
    return res.json({ success: true, message: 'Path reopened and available for A* navigation.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Trains CRUD ----
router.get('/trains', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const trains = await db.trains.find(filter, { minutesToDeparture: 1 });
    return res.json({ success: true, trains });
  } catch (err) {
    return next(err);
  }
});

router.post('/trains', async (req, res, next) => {
  try {
    const { stationCode, trainNumber, name, origin, destination, scheduledDeparture, platformCode } = req.body;
    if (!stationCode || !trainNumber || !name || !origin || !destination || !scheduledDeparture || !platformCode) {
      return res.status(400).json({ success: false, message: 'All required train fields must be filled.' });
    }
    const created = await db.trains.create({
      ...req.body,
      stationCode: String(stationCode).toUpperCase(),
      expectedDeparture: req.body.expectedDeparture || scheduledDeparture,
      expectedArrival: req.body.expectedArrival || req.body.scheduledArrival || '--',
      delayMinutes: Number(req.body.delayMinutes) || 0,
      minutesToDeparture: Number(req.body.minutesToDeparture) || 30,
      isSampleData: true,
    });
    emitStationEvent(created.stationCode, 'train:updated', created);
    return res.status(201).json({ success: true, train: created });
  } catch (err) {
    return next(err);
  }
});

router.put('/trains/:id', async (req, res, next) => {
  try {
    const existing = await db.trains.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Train not found.' });

    const updates = { ...req.body };
    if (updates.platformCode && updates.platformCode !== existing.platformCode) {
      updates.previousPlatform = existing.platformCode;
      updates.status = 'platform_changed';

      // Auto-publish a live platform change alert
      const alert = await db.alerts.create({
        stationCode: existing.stationCode,
        title: `Platform Change: ${existing.trainNumber} ${existing.name}`,
        message: `Train ${existing.trainNumber} ${existing.name} (Sample Data) changed from ${existing.platformCode} to ${updates.platformCode}.`,
        type: 'platform_change',
        severity: 'warning',
        relatedTrainNumber: existing.trainNumber,
        oldPlatform: existing.platformCode,
        newPlatform: updates.platformCode,
        active: true,
        createdBy: req.user.name,
      });
      emitStationEvent(existing.stationCode, 'alert:new', alert);
    }

    const updated = await db.trains.updateById(req.params.id, updates);
    emitStationEvent(updated.stationCode, 'train:updated', updated);
    return res.json({ success: true, train: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/trains/:id', async (req, res, next) => {
  try {
    const removed = await db.trains.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Train not found.' });
    return res.json({ success: true, message: 'Train deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Alerts CRUD ----
router.get('/alerts', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const alerts = await db.alerts.find(filter, { createdAt: -1 });
    return res.json({ success: true, alerts });
  } catch (err) {
    return next(err);
  }
});

router.post('/alerts', async (req, res, next) => {
  try {
    const { stationCode, title, message, type = 'general', severity = 'info' } = req.body;
    if (!stationCode || !title || !message) {
      return res.status(400).json({ success: false, message: 'Station, title, and message are required.' });
    }
    const code = String(stationCode).toUpperCase();
    const alert = await db.alerts.create({
      ...req.body,
      stationCode: code,
      type,
      severity,
      active: req.body.active !== false,
      createdBy: req.user.name,
    });

    await db.notifications.create({
      userId: null,
      stationCode: code,
      title: alert.title,
      message: alert.message,
      type: alert.type === 'platform_change' ? 'platform_change' : alert.type === 'delay' ? 'delay' : 'general',
      severity: alert.severity,
      readBy: [],
    });

    emitStationEvent(code, 'alert:new', alert);
    return res.status(201).json({ success: true, alert });
  } catch (err) {
    return next(err);
  }
});

router.put('/alerts/:id', async (req, res, next) => {
  try {
    const updated = await db.alerts.updateById(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Alert not found.' });
    emitStationEvent(updated.stationCode, 'alert:updated', updated);
    return res.json({ success: true, alert: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/alerts/:id', async (req, res, next) => {
  try {
    const removed = await db.alerts.deleteById(req.params.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Alert not found.' });
    return res.json({ success: true, message: 'Alert deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ---- Emergencies Management ----
router.get('/emergencies', async (req, res, next) => {
  try {
    const filter = req.query.stationCode ? { stationCode: String(req.query.stationCode).toUpperCase() } : {};
    const emergencies = await db.emergencies.find(filter, { createdAt: -1 });
    return res.json({ success: true, emergencies });
  } catch (err) {
    return next(err);
  }
});

router.put('/emergencies/:id', async (req, res, next) => {
  try {
    const { status, priority, adminNotes } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (priority) updates.priority = priority;
    if (adminNotes !== undefined) updates.adminNotes = adminNotes;
    const updated = await db.emergencies.updateById(req.params.id, updates);
    if (!updated) return res.status(404).json({ success: false, message: 'Emergency report not found.' });
    emitAdminEvent('emergency:updated', updated);
    return res.json({ success: true, emergency: updated });
  } catch (err) {
    return next(err);
  }
});

// ---- Users Management ----
router.get('/users', async (_req, res, next) => {
  try {
    const users = await db.users.find({}, { createdAt: -1 });
    return res.json({ success: true, users: users.map(sanitizeUser) });
  } catch (err) {
    return next(err);
  }
});

router.put('/users/:id', async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.active === 'boolean') updates.active = req.body.active;
    if (['passenger', 'admin'].includes(req.body.role)) updates.role = req.body.role;
    if (typeof req.body.accessibilityNeeded === 'boolean') updates.accessibilityNeeded = req.body.accessibilityNeeded;
    const updated = await db.users.updateById(req.params.id, updates);
    if (!updated) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.json({ success: true, user: sanitizeUser(updated) });
  } catch (err) {
    return next(err);
  }
});

export default router;
