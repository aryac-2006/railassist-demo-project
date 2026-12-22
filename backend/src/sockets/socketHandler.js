let ioInstance = null;

export function setupSockets(io) {
  ioInstance = io;
  io.on('connection', (socket) => {
    socket.on('join-station', (stationCode) => {
      if (typeof stationCode === 'string' && stationCode.trim()) {
        const room = `station:${stationCode.toUpperCase()}`;
        socket.join(room);
      }
    });

    socket.on('leave-station', (stationCode) => {
      if (typeof stationCode === 'string' && stationCode.trim()) {
        socket.leave(`station:${stationCode.toUpperCase()}`);
      }
    });

    socket.on('join-admin', () => {
      socket.join('admin');
    });
  });
}

export function emitStationEvent(stationCode, eventName, payload) {
  if (!ioInstance) return;
  ioInstance.to(`station:${String(stationCode).toUpperCase()}`).emit(eventName, payload);
  ioInstance.emit(`global:${eventName}`, { stationCode, ...payload });
}

export function emitAdminEvent(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.to('admin').emit(eventName, payload);
}
