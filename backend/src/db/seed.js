import mongoose from 'mongoose';
import { env } from '../config/env.js';
import * as models from '../models/index.js';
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

async function runSeed() {
  if (!env.mongoUri) {
    console.error('ERROR: MONGODB_URI is not set in backend/.env. Cannot seed MongoDB Atlas.');
    process.exit(1);
  }

  await mongoose.connect(env.mongoUri);
  console.log('Connected to MongoDB Atlas. Seeding RailAssist collections...');

  await Promise.all([
    models.User.deleteMany({}),
    models.Station.deleteMany({}),
    models.Platform.deleteMany({}),
    models.NavigationNode.deleteMany({}),
    models.NavigationEdge.deleteMany({}),
    models.Facility.deleteMany({}),
    models.Train.deleteMany({}),
    models.Alert.deleteMany({}),
    models.BlockedPath.deleteMany({}),
    models.Emergency.deleteMany({}),
    models.Notification.deleteMany({}),
  ]);

  await models.User.insertMany(buildSeedUsers());
  await models.Station.insertMany(seedStations);
  await models.Platform.insertMany(seedPlatforms);
  await models.NavigationNode.insertMany(seedNodes);
  await models.NavigationEdge.insertMany(seedEdges);
  await models.Facility.insertMany(seedFacilities);
  await models.Train.insertMany(seedTrains);
  await models.Alert.insertMany(seedAlerts);
  await models.BlockedPath.insertMany(seedBlockedPaths);
  await models.Emergency.insertMany(seedEmergencies);
  await models.Notification.insertMany(seedNotifications);

  console.log('RailAssist MongoDB seed completed successfully.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
