import { Router } from 'express';
import { db } from '../db/store.js';
import { findShortestPath, findNearestFacility } from '../algorithms/astar.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.post('/route', optionalAuth, async (req, res, next) => {
  try {
    const {
      stationCode = 'PUNE',
      fromNodeKey,
      toNodeKey,
      accessibleOnly = false,
      brisk = false,
      saveHistory = true,
    } = req.body;

    const code = String(stationCode).toUpperCase();
    if (!fromNodeKey || !toNodeKey) {
      return res.status(400).json({
        success: false,
        message: 'Both source and destination locations are required.',
      });
    }

    const [nodes, edges, blockedRecords] = await Promise.all([
      db.nodes.find({ stationCode: code }),
      db.edges.find({ stationCode: code }),
      db.blockedPaths.find({ stationCode: code, active: true }),
    ]);

    const blockedEdgeKeys = new Set(blockedRecords.map((b) => b.edgeKey));
    const result = findShortestPath(nodes, edges, fromNodeKey, toNodeKey, {
      accessibleOnly: Boolean(accessibleOnly),
      brisk: Boolean(brisk),
      blockedEdgeKeys,
    });

    if (!result.found) {
      return res.status(404).json({
        success: false,
        message: result.reason,
        route: result,
      });
    }

    if (saveHistory && req.user && fromNodeKey !== toNodeKey) {
      await db.history.create({
        userId: req.user.id,
        stationCode: code,
        fromNodeKey,
        fromLabel: result.nodes[0].label,
        toNodeKey,
        toLabel: result.nodes[result.nodes.length - 1].label,
        distanceMeters: result.distanceMeters,
        estimatedSeconds: result.estimatedSeconds,
        accessibleOnly: Boolean(accessibleOnly),
      });
    }

    return res.json({ success: true, route: result });
  } catch (err) {
    return next(err);
  }
});

router.post('/nearest', optionalAuth, async (req, res, next) => {
  try {
    const { stationCode = 'PUNE', fromNodeKey, facilityType, accessibleOnly = false } = req.body;
    const code = String(stationCode).toUpperCase();

    if (!fromNodeKey || !facilityType) {
      return res.status(400).json({
        success: false,
        message: 'Current location and facility type are required.',
      });
    }

    const [nodes, edges, blockedRecords] = await Promise.all([
      db.nodes.find({ stationCode: code }),
      db.edges.find({ stationCode: code }),
      db.blockedPaths.find({ stationCode: code, active: true }),
    ]);

    const blockedEdgeKeys = new Set(blockedRecords.map((b) => b.edgeKey));
    const result = findNearestFacility(nodes, edges, fromNodeKey, facilityType, {
      accessibleOnly: Boolean(accessibleOnly),
      blockedEdgeKeys,
    });

    if (!result.found) {
      return res.status(404).json({ success: false, message: result.reason });
    }

    return res.json({ success: true, route: result, nearest: result.targetNode });
  } catch (err) {
    return next(err);
  }
});

router.post('/catch-train', optionalAuth, async (req, res, next) => {
  try {
    const { stationCode = 'PUNE', fromNodeKey, trainNumber, accessibleOnly = false } = req.body;
    const code = String(stationCode).toUpperCase();

    if (!fromNodeKey || !trainNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please select your current location and target train.',
      });
    }

    const train = await db.trains.findOne({ stationCode: code, trainNumber: String(trainNumber) });
    if (!train) {
      return res.status(404).json({ success: false, message: 'Selected train not found.' });
    }

    const platform = await db.platforms.findOne({ stationCode: code, code: train.platformCode });
    if (!platform) {
      return res.status(404).json({ success: false, message: 'Assigned platform node not found.' });
    }

    const [nodes, edges, blockedRecords] = await Promise.all([
      db.nodes.find({ stationCode: code }),
      db.edges.find({ stationCode: code }),
      db.blockedPaths.find({ stationCode: code, active: true }),
    ]);

    const blockedEdgeKeys = new Set(blockedRecords.map((b) => b.edgeKey));
    const route = findShortestPath(nodes, edges, fromNodeKey, platform.nodeKey, {
      accessibleOnly: Boolean(accessibleOnly),
      brisk: true,
      blockedEdgeKeys,
    });

    if (!route.found) {
      return res.status(404).json({ success: false, message: route.reason });
    }

    const walkMinutes = Math.max(1, Math.ceil(route.estimatedSeconds / 60));
    const briskMinutes = Math.max(1, Math.ceil(route.briskSeconds / 60));
    const remaining = Number(train.minutesToDeparture ?? 30);
    const bufferMinutes = remaining - walkMinutes;

    let urgency = 'comfortable';
    let recommendation = 'You have sufficient time to reach the platform comfortably.';
    if (remaining < briskMinutes) {
      urgency = 'critical';
      recommendation = 'Departure is imminent. Proceed immediately using the fastest route or speak to station staff.';
    } else if (bufferMinutes <= 5) {
      urgency = 'hurry';
      recommendation = 'Time is tight. Follow the highlighted shortest path at a brisk pace without detours.';
    }

    return res.json({
      success: true,
      train,
      platform,
      route,
      timing: {
        minutesToDeparture: remaining,
        normalWalkMinutes: walkMinutes,
        briskWalkMinutes: briskMinutes,
        bufferMinutes,
        urgency,
        recommendation,
        isSampleData: true,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
