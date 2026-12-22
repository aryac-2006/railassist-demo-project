import { connectDatabase } from '../backend/src/db/connection.js';
import { initDemoStore } from '../backend/src/db/store.js';
import { createApp } from '../backend/src/app.js';

let appPromise = null;

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const dbState = await connectDatabase();
      if (dbState.mode === 'demo') {
        initDemoStore();
      }
      return createApp();
    })();
  }
  return appPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
