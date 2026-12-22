import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from './config/env.js';
import { connectDatabase } from './db/connection.js';
import { initDemoStore } from './db/store.js';
import { createApp } from './app.js';
import { setupSockets } from './sockets/socketHandler.js';

async function bootstrap() {
  const dbState = await connectDatabase();
  if (dbState.mode === 'demo') {
    initDemoStore();
  }

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: {
      origin: env.nodeEnv === 'development' ? '*' : env.clientUrl,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  setupSockets(io);

  server.listen(env.port, () => {
    console.log(`
===========================================================
  RailAssist Backend Server Running
  URL:       http://localhost:${env.port}
  API:       http://localhost:${env.port}/api/health
  DB Mode:   ${dbState.mode.toUpperCase()}
  Demo Accounts:
    Admin:     admin@railassist.in / Admin@123
    Passenger: passenger@railassist.in / Passenger@123
===========================================================
`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start RailAssist server:', err);
  process.exit(1);
});
