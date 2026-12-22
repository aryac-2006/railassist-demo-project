import mongoose from 'mongoose';
import { env } from '../config/env.js';

let dbState = {
  connected: false,
  mode: 'demo', // 'mongodb' | 'demo'
  message: 'Running in Demo Store mode',
};

export async function connectDatabase() {
  if (env.demoMode || !env.mongoUri) {
    dbState = {
      connected: false,
      mode: 'demo',
      message: env.mongoUri
        ? 'DEMO_MODE=true — using in-memory Demo Store'
        : 'MONGODB_URI not configured — using in-memory Demo Store (set MONGODB_URI in backend/.env for MongoDB Atlas)',
    };
    console.log(`[RailAssist DB] ${dbState.message}`);
    return dbState;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbState = {
      connected: true,
      mode: 'mongodb',
      message: 'Connected to MongoDB Atlas via Mongoose',
    };
    console.log(`[RailAssist DB] ${dbState.message}`);
    return dbState;
  } catch (err) {
    dbState = {
      connected: false,
      mode: 'demo',
      message: `MongoDB connection unavailable (${err.message}). Falling back to in-memory Demo Store.`,
    };
    console.warn(`[RailAssist DB] ${dbState.message}`);
    return dbState;
  }
}

export function getDbState() {
  return dbState;
}
