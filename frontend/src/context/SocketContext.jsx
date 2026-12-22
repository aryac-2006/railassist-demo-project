import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { useStation } from './StationContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { activeCode, refreshStation } = useStation();
  const [connected, setConnected] = useState(false);
  const [toasts, setToasts] = useState([]);
  const socketRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title, message, severity = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, title, message, severity }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  }, []);

  useEffect(() => {
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const explicitSocket = import.meta.env.VITE_SOCKET_URL;

    // On serverless hosts without a dedicated Socket.IO server URL, skip noisy WS retries
    // and rely on clean periodic REST refresh.
    if (!isLocal && !explicitSocket) {
      setConnected(false);
      const timer = setInterval(() => {
        refreshStation();
      }, 30000);
      return () => clearInterval(timer);
    }

    const socketUrl = explicitSocket || window.location.origin;
    const socket = io(socketUrl, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-station', activeCode);
    });
    socket.on('disconnect', () => setConnected(false));

    socket.on('alert:new', (alert) => {
      pushToast(alert.title || 'New Station Alert', alert.message || '', alert.severity || 'warning');
      refreshStation();
    });
    socket.on('path:blocked', (bp) => {
      pushToast(
        'Path Temporarily Blocked',
        `${bp.fromLabel || bp.fromNode} ↔ ${bp.toLabel || bp.toNode}: ${bp.reason}`,
        'warning'
      );
      refreshStation();
    });
    socket.on('path:unblocked', () => {
      pushToast('Path Reopened', 'A blocked station corridor is now open for A* routing.', 'info');
      refreshStation();
    });
    socket.on('train:updated', (train) => {
      pushToast(
        `Train Update: ${train.trainNumber}`,
        `${train.name} — Platform ${train.platformCode} (${train.status.replace(/_/g, ' ')})`,
        train.status === 'platform_changed' ? 'warning' : 'info'
      );
      refreshStation();
    });
    socket.on('station:updated', () => refreshStation());

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCode]);

  return (
    <SocketContext.Provider value={{ connected, socket: socketRef.current, toasts, pushToast, dismissToast }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
