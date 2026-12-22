import crypto from 'crypto';
import * as models from '../models/index.js';
import { getDbState } from './connection.js';
import {
  buildSeedUsers,
  seedStations,
  seedPlatforms,
  seedNodes,
  seedEdges,
  seedFacilities,
  seedTrains,
  seedAlerts,
  seedBlockedPaths,
  seedEmergencies,
  seedNotifications,
} from './seedData.js';

const COLLECTION_MODEL_MAP = {
  users: models.User,
  stations: models.Station,
  platforms: models.Platform,
  facilities: models.Facility,
  nodes: models.NavigationNode,
  edges: models.NavigationEdge,
  trains: models.Train,
  alerts: models.Alert,
  emergencies: models.Emergency,
  blockedPaths: models.BlockedPath,
  history: models.NavigationHistory,
  notifications: models.Notification,
};

function makeId() {
  return crypto.randomBytes(12).toString('hex');
}

function attachMeta(doc) {
  const now = new Date();
  return {
    ...doc,
    _id: doc._id || makeId(),
    createdAt: doc.createdAt || now,
    updatedAt: doc.updatedAt || now,
  };
}

// In-memory Demo Store (populated once at startup)
const memory = {
  users: [],
  stations: [],
  platforms: [],
  facilities: [],
  nodes: [],
  edges: [],
  trains: [],
  alerts: [],
  emergencies: [],
  blockedPaths: [],
  history: [],
  notifications: [],
};

let seeded = false;

export function initDemoStore() {
  if (seeded) return;
  seeded = true;
  memory.users = buildSeedUsers().map((u, idx) =>
    attachMeta({ ...u, _id: idx === 0 ? 'demo-admin-1' : `demo-passenger-${idx}` })
  );
  memory.stations = seedStations.map(attachMeta);
  memory.platforms = seedPlatforms.map(attachMeta);
  memory.facilities = seedFacilities.map(attachMeta);
  memory.nodes = seedNodes.map(attachMeta);
  memory.edges = seedEdges.map(attachMeta);
  memory.trains = seedTrains.map(attachMeta);
  memory.alerts = seedAlerts.map(attachMeta);
  memory.blockedPaths = seedBlockedPaths.map(attachMeta);
  memory.emergencies = seedEmergencies.map(attachMeta);
  memory.notifications = seedNotifications.map(attachMeta);
  memory.history = [
    attachMeta({
      userId: 'demo-passenger-1',
      stationCode: 'PUNE',
      fromNodeKey: 'pune-ent-main',
      fromLabel: 'Main Entrance (Gate 1)',
      toNodeKey: 'pune-pf1-mid',
      toLabel: 'Platform 1 (Central)',
      distanceMeters: 38,
      estimatedSeconds: 30,
      accessibleOnly: false,
    }),
    attachMeta({
      userId: 'demo-passenger-1',
      stationCode: 'PUNE',
      fromNodeKey: 'pune-ent-main',
      fromLabel: 'Main Entrance (Gate 1)',
      toNodeKey: 'pune-pf4-mid',
      toLabel: 'Platform 4 (Central)',
      distanceMeters: 196,
      estimatedSeconds: 220,
      accessibleOnly: true,
    }),
  ];
}

function isMongo() {
  return getDbState().mode === 'mongodb' && getDbState().connected;
}

function matchesFilter(doc, filter = {}) {
  return Object.entries(filter).every(([key, value]) => {
    if (value === undefined) return true;
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof RegExp)) {
      if ('$in' in value) return value.$in.includes(doc[key]);
      if ('$ne' in value) return doc[key] !== value.$ne;
    }
    if (value instanceof RegExp) return value.test(String(doc[key] ?? ''));
    if (key === '_id') return String(doc._id) === String(value);
    return doc[key] === value;
  });
}

function sortDocs(list, sort = {}) {
  const entries = Object.entries(sort);
  if (entries.length === 0) return list;
  return [...list].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = a[field] instanceof Date ? a[field].getTime() : a[field];
      const bv = b[field] instanceof Date ? b[field].getTime() : b[field];
      if (av === bv) continue;
      if (av == null) return 1;
      if (bv == null) return -1;
      return dir < 0 ? (av < bv ? 1 : -1) : av < bv ? -1 : 1;
    }
    return 0;
  });
}

function clone(doc) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

export function createRepository(collectionName) {
  const Model = COLLECTION_MODEL_MAP[collectionName];

  return {
    async find(filter = {}, sort = {}) {
      if (isMongo()) {
        return Model.find(filter).sort(sort).lean();
      }
      initDemoStore();
      const filtered = memory[collectionName].filter((d) => matchesFilter(d, filter));
      return sortDocs(filtered, sort).map(clone);
    },

    async findOne(filter = {}) {
      if (isMongo()) {
        return Model.findOne(filter).lean();
      }
      initDemoStore();
      const found = memory[collectionName].find((d) => matchesFilter(d, filter));
      return clone(found);
    },

    async findById(id) {
      if (isMongo()) {
        try {
          return await Model.findById(id).lean();
        } catch {
          return null;
        }
      }
      initDemoStore();
      const found = memory[collectionName].find((d) => String(d._id) === String(id));
      return clone(found);
    },

    async create(data) {
      if (isMongo()) {
        const doc = await Model.create(data);
        return doc.toObject();
      }
      initDemoStore();
      const doc = attachMeta({ ...data });
      memory[collectionName].push(doc);
      return clone(doc);
    },

    async updateById(id, updates) {
      if (isMongo()) {
        try {
          return await Model.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
        } catch {
          return null;
        }
      }
      initDemoStore();
      const idx = memory[collectionName].findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const updated = { ...memory[collectionName][idx], ...updates, updatedAt: new Date() };
      memory[collectionName][idx] = updated;
      return clone(updated);
    },

    async updateOne(filter, updates) {
      if (isMongo()) {
        return Model.findOneAndUpdate(filter, updates, { new: true, runValidators: true }).lean();
      }
      initDemoStore();
      const idx = memory[collectionName].findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) return null;
      const updated = { ...memory[collectionName][idx], ...updates, updatedAt: new Date() };
      memory[collectionName][idx] = updated;
      return clone(updated);
    },

    async deleteById(id) {
      if (isMongo()) {
        try {
          return await Model.findByIdAndDelete(id).lean();
        } catch {
          return null;
        }
      }
      initDemoStore();
      const idx = memory[collectionName].findIndex((d) => String(d._id) === String(id));
      if (idx === -1) return null;
      const [removed] = memory[collectionName].splice(idx, 1);
      return clone(removed);
    },

    async deleteOne(filter) {
      if (isMongo()) {
        return Model.findOneAndDelete(filter).lean();
      }
      initDemoStore();
      const idx = memory[collectionName].findIndex((d) => matchesFilter(d, filter));
      if (idx === -1) return null;
      const [removed] = memory[collectionName].splice(idx, 1);
      return clone(removed);
    },

    async count(filter = {}) {
      if (isMongo()) {
        return Model.countDocuments(filter);
      }
      initDemoStore();
      return memory[collectionName].filter((d) => matchesFilter(d, filter)).length;
    },
  };
}

export const db = {
  users: createRepository('users'),
  stations: createRepository('stations'),
  platforms: createRepository('platforms'),
  facilities: createRepository('facilities'),
  nodes: createRepository('nodes'),
  edges: createRepository('edges'),
  trains: createRepository('trains'),
  alerts: createRepository('alerts'),
  emergencies: createRepository('emergencies'),
  blockedPaths: createRepository('blockedPaths'),
  history: createRepository('history'),
  notifications: createRepository('notifications'),
};
