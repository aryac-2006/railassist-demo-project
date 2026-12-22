import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const StationContext = createContext(null);

export function StationProvider({ children }) {
  const [stations, setStations] = useState([]);
  const [activeCode, setActiveCode] = useState(() => localStorage.getItem('railassist_station') || 'PUNE');
  const [stationData, setStationData] = useState({
    station: null,
    platforms: [],
    facilities: [],
    nodes: [],
    edges: [],
    blockedPaths: [],
    trains: [],
    alerts: [],
  });
  const [currentCheckpoint, setCurrentCheckpoint] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('railassist_checkpoint') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dbMode, setDbMode] = useState('demo');

  const fetchStations = useCallback(async () => {
    try {
      const [stRes, healthRes] = await Promise.all([api.get('/stations'), api.get('/health')]);
      setStations(stRes.data.stations || []);
      setDbMode(healthRes.data?.database?.mode || 'demo');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const fetchStationDetail = useCallback(async (code) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/stations/${code}`);
      setStationData({
        station: data.station,
        platforms: data.platforms || [],
        facilities: data.facilities || [],
        nodes: data.nodes || [],
        edges: data.edges || [],
        blockedPaths: data.blockedPaths || [],
        trains: data.trains || [],
        alerts: data.alerts || [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  useEffect(() => {
    localStorage.setItem('railassist_station', activeCode);
    fetchStationDetail(activeCode);
  }, [activeCode, fetchStationDetail]);

  const selectStation = (code) => {
    const upper = String(code).toUpperCase();
    if (upper !== activeCode) {
      setActiveCode(upper);
      setCurrentCheckpoint(null);
      localStorage.removeItem('railassist_checkpoint');
    }
  };

  const setCheckpoint = (node) => {
    setCurrentCheckpoint(node);
    if (node) {
      localStorage.setItem('railassist_checkpoint', JSON.stringify(node));
      if (node.stationCode && node.stationCode !== activeCode) {
        setActiveCode(node.stationCode);
      }
    } else {
      localStorage.removeItem('railassist_checkpoint');
    }
  };

  return (
    <StationContext.Provider
      value={{
        stations,
        activeCode,
        ...stationData,
        currentCheckpoint,
        setCheckpoint,
        selectStation,
        refreshStation: () => fetchStationDetail(activeCode),
        refreshStations: fetchStations,
        loading,
        error,
        dbMode,
      }}
    >
      {children}
    </StationContext.Provider>
  );
}

export function useStation() {
  const ctx = useContext(StationContext);
  if (!ctx) throw new Error('useStation must be used within StationProvider');
  return ctx;
}
