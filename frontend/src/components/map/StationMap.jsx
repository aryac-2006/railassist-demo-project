import React, { useMemo, useEffect } from 'react';
import {
  MapContainer,
  Polyline,
  Rectangle,
  Marker,
  Popup,
  Tooltip,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { NODE_COLORS } from '../../utils/icons';
import { humanizeType } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';

function FitBoundsHelper({ width, height, routeNodes }) {
  const map = useMap();

  useEffect(() => {
    if (routeNodes && routeNodes.length >= 2) {
      const lats = routeNodes.map((n) => height - n.y);
      const lngs = routeNodes.map((n) => n.x);
      const bounds = [
        [Math.min(...lats) - 45, Math.min(...lngs) - 60],
        [Math.max(...lats) + 45, Math.max(...lngs) + 60],
      ];
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 1.4 });
    } else {
      map.fitBounds(
        [
          [0, 0],
          [height, width],
        ],
        { padding: [12, 12] }
      );
    }
  }, [map, width, height, routeNodes]);

  return null;
}

function createNodeIcon(node, role, color) {
  const isSpecial = role === 'start' || role === 'end' || role === 'checkpoint';
  const size = isSpecial ? 24 : node.type === 'platform' ? 16 : node.type === 'walkway' ? 9 : 14;
  const ring =
    role === 'start'
      ? 'box-shadow:0 0 0 4px rgba(5,150,105,0.28); border:2.5px solid #fff;'
      : role === 'end'
        ? 'box-shadow:0 0 0 4px rgba(220,38,38,0.28); border:2.5px solid #fff;'
        : role === 'checkpoint'
          ? 'box-shadow:0 0 0 4px rgba(37,99,235,0.3); border:2.5px solid #fff;'
          : 'border:2px solid #fff; box-shadow:0 1px 3px rgba(11,31,58,0.28);';

  const bg =
    role === 'start'
      ? '#059669'
      : role === 'end'
        ? '#DC2626'
        : role === 'checkpoint'
          ? '#2563EB'
          : color;

  const inner =
    role === 'start'
      ? 'A'
      : role === 'end'
        ? 'B'
        : role === 'checkpoint'
          ? 'QR'
          : '';

  return L.divIcon({
    className: 'railassist-custom-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};${ring}display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${role === 'checkpoint' ? 8 : 11}px;line-height:1;">${inner}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createLabelIcon(text, cls = '') {
  return L.divIcon({
    className: 'railassist-label-icon',
    html: `<div style="white-space:nowrap;font-weight:700;letter-spacing:0.04em;${cls}">${text}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function StationMap({
  station,
  nodes = [],
  edges = [],
  platforms = [],
  route = null,
  floorFilter = 'all',
  startNodeKey = '',
  endNodeKey = '',
  checkpointNodeKey = '',
  onSetStart,
  onSetEnd,
  heightClass = 'h-[500px] lg:h-[580px]',
}) {
  const { localize } = useLanguage();
  const mapWidth = station?.mapWidth || 1000;
  const mapHeight = station?.mapHeight || 620;

  const pt = (x, y) => [mapHeight - y, x];

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.nodeKey, n])), [nodes]);

  const routeNodeKeys = useMemo(() => {
    if (!route?.nodes) return new Set();
    return new Set(route.nodes.map((n) => n.nodeKey));
  }, [route]);

  const routeEdgeKeys = useMemo(() => {
    if (!route?.edges) return new Set();
    return new Set(route.edges.map((e) => e.edgeKey));
  }, [route]);

  const visibleNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (floorFilter === 'all') return true;
      if (routeNodeKeys.has(n.nodeKey)) return true;
      return n.floor === floorFilter;
    });
  }, [nodes, floorFilter, routeNodeKeys]);

  const visibleEdges = useMemo(() => {
    return edges.filter((e) => {
      const a = nodeMap.get(e.fromNode);
      const b = nodeMap.get(e.toNode);
      if (!a || !b) return false;
      if (floorFilter === 'all') return true;
      if (routeEdgeKeys.has(e.edgeKey)) return true;
      return a.floor === floorFilter || b.floor === floorFilter;
    });
  }, [edges, nodeMap, floorFilter, routeEdgeKeys]);

  // Build schematic platform bands from platform node Y coordinates
  const platformBands = useMemo(() => {
    return platforms
      .map((pf) => {
        const pfNode = nodeMap.get(pf.nodeKey);
        if (!pfNode) return null;
        return { code: pf.code, name: pf.name, y: pfNode.y, status: pf.status };
      })
      .filter(Boolean);
  }, [platforms, nodeMap]);

  const isPune = station?.code === 'PUNE';

  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#EDF1F6] ${heightClass}`}>
      <MapContainer
        crs={L.CRS.Simple}
        bounds={[
          [0, 0],
          [mapHeight, mapWidth],
        ]}
        minZoom={-1.2}
        maxZoom={2.5}
        zoomSnap={0.25}
        scrollWheelZoom={true}
        attributionControl={false}
        className="h-full w-full"
      >
        <FitBoundsHelper width={mapWidth} height={mapHeight} routeNodes={route?.nodes} />

        {/* Outer Station Boundary */}
        <Rectangle
          bounds={[pt(25, 18), pt(mapWidth - 25, mapHeight - 15)]}
          pathOptions={{ color: '#CBD5E1', weight: 1.5, fillColor: '#F8FAFC', fillOpacity: 1 }}
        />

        {/* South Main Station Concourse Building */}
        <Rectangle
          bounds={
            isPune
              ? [pt(65, 495), pt(935, 595)]
              : [pt(95, 420), pt(905, 515)]
          }
          pathOptions={{
            color: '#94A3B8',
            weight: 1.5,
            fillColor: '#E2E8F0',
            fillOpacity: 0.75,
          }}
        />
        <Marker
          position={pt(mapWidth / 2, isPune ? 550 : 482)}
          interactive={false}
          icon={createLabelIcon(
            'MAIN CONCOURSE BUILDING & TICKETING HALL',
            'font-size:10px;color:#475569;transform:translate(-50%,-50%);opacity:0.85;'
          )}
        />

        {/* Schematic Platform Bands & Railway Tracks */}
        {platformBands.map((pb) => {
          const bandFill =
            pb.status === 'crowded'
              ? '#FEF3C7'
              : pb.status === 'maintenance'
                ? '#FEE2E2'
                : '#FFFFFF';
          const bandBorder =
            pb.status === 'crowded'
              ? '#F59E0B'
              : pb.status === 'maintenance'
                ? '#EF4444'
                : '#CBD5E1';
          return (
            <React.Fragment key={pb.code}>
              {/* Track Line (above platform) */}
              <Polyline
                positions={[pt(40, pb.y - 24), pt(mapWidth - 40, pb.y - 24)]}
                pathOptions={{ color: '#94A3B8', weight: 2, dashArray: '6 6' }}
              />
              {/* Platform Slab */}
              <Rectangle
                bounds={[pt(75, pb.y - 16), pt(mapWidth - 75, pb.y + 18)]}
                pathOptions={{
                  color: bandBorder,
                  weight: 1.25,
                  fillColor: bandFill,
                  fillOpacity: 0.95,
                }}
              />
              <Marker
                position={pt(52, pb.y + 1)}
                interactive={false}
                icon={createLabelIcon(
                  pb.code,
                  'font-size:10px;background:#0B1F3A;color:#fff;padding:2px 5px;border-radius:4px;transform:translate(-50%,-50%);'
                )}
              />
            </React.Fragment>
          );
        })}

        {/* Overhead Foot Overbridge Schematic Decks */}
        {isPune ? (
          <>
            <Rectangle
              bounds={[pt(276, 78), pt(304, 462)]}
              pathOptions={{
                color: '#334155',
                weight: 1,
                dashArray: '4 4',
                fillColor: '#CBD5E1',
                fillOpacity: floorFilter === 'fob' ? 0.8 : 0.35,
              }}
            />
            <Marker
              position={pt(290, 62)}
              interactive={false}
              icon={createLabelIcon(
                'WEST FOB (LIFTS/RAMP)',
                'font-size:9px;color:#1E293B;background:#E2E8F0;padding:1px 5px;border-radius:4px;transform:translate(-50%,-50%);border:1px solid #94A3B8;'
              )}
            />
            <Rectangle
              bounds={[pt(686, 78), pt(714, 462)]}
              pathOptions={{
                color: '#334155',
                weight: 1,
                dashArray: '4 4',
                fillColor: '#CBD5E1',
                fillOpacity: floorFilter === 'fob' ? 0.8 : 0.35,
              }}
            />
            <Marker
              position={pt(700, 62)}
              interactive={false}
              icon={createLabelIcon(
                'EAST FOB (ESC/LIFTS)',
                'font-size:9px;color:#1E293B;background:#E2E8F0;padding:1px 5px;border-radius:4px;transform:translate(-50%,-50%);border:1px solid #94A3B8;'
              )}
            />
          </>
        ) : (
          <>
            <Rectangle
              bounds={[pt(296, 80), pt(324, 385)]}
              pathOptions={{
                color: '#334155',
                weight: 1,
                dashArray: '4 4',
                fillColor: '#CBD5E1',
                fillOpacity: floorFilter === 'fob' ? 0.8 : 0.35,
              }}
            />
            <Marker
              position={pt(310, 65)}
              interactive={false}
              icon={createLabelIcon(
                'MAIN FOB (LIFT)',
                'font-size:9px;color:#1E293B;background:#E2E8F0;padding:1px 5px;border-radius:4px;transform:translate(-50%,-50%);border:1px solid #94A3B8;'
              )}
            />
          </>
        )}

        {/* Base Navigation Graph Edges */}
        {visibleEdges.map((edge) => {
          const a = nodeMap.get(edge.fromNode);
          const b = nodeMap.get(edge.toNode);
          const isRouteEdge = routeEdgeKeys.has(edge.edgeKey);
          if (isRouteEdge) return null; // Render highlighted route on top

          const color = edge.isBlocked
            ? '#DC2626'
            : edge.pathType === 'lift' || edge.pathType === 'ramp'
              ? '#16A34A'
              : edge.pathType === 'fob_bridge'
                ? '#334155'
                : edge.pathType === 'stairs' || edge.pathType === 'escalator'
                  ? '#94A3B8'
                  : '#CBD5E1';

          return (
            <Polyline
              key={edge.edgeKey}
              positions={[pt(a.x, a.y), pt(b.x, b.y)]}
              pathOptions={{
                color,
                weight: edge.isBlocked ? 3 : 2,
                dashArray: edge.isBlocked ? '5 5' : edge.pathType === 'fob_bridge' ? '4 4' : undefined,
                opacity: edge.isBlocked ? 0.95 : 0.7,
              }}
            >
              {edge.isBlocked && (
                <Tooltip sticky>
                  <span className="text-xs font-semibold text-red-700">
                    BLOCKED: {edge.blockedReason || 'Temporarily closed'}
                  </span>
                </Tooltip>
              )}
            </Polyline>
          );
        })}

        {/* Highlighted A* Shortest Path */}
        {route?.nodes && route.nodes.length >= 2 && (
          <>
            <Polyline
              positions={route.nodes.map((n) => pt(n.x, n.y))}
              pathOptions={{
                color: '#0B1F3A',
                weight: 9,
                opacity: 0.25,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
            <Polyline
              positions={route.nodes.map((n) => pt(n.x, n.y))}
              pathOptions={{
                color: route.accessibleOnly ? '#059669' : '#2563EB',
                weight: 5,
                opacity: 1,
                lineCap: 'round',
                lineJoin: 'round',
                className: 'railassist-route-anim',
              }}
            />
          </>
        )}

        {/* Clickable Facility & Navigation Nodes */}
        {visibleNodes.map((node) => {
          const role =
            node.nodeKey === endNodeKey
              ? 'end'
              : node.nodeKey === startNodeKey
                ? 'start'
                : node.nodeKey === checkpointNodeKey
                  ? 'checkpoint'
                  : 'default';

          const color = NODE_COLORS[node.type] || '#334155';
          const label = localize(node, 'label');

          return (
            <Marker
              key={node.nodeKey}
              position={pt(node.x, node.y)}
              icon={createNodeIcon(node, role, color)}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>
                <span className="text-xs font-semibold text-navy-900">{label}</span>
              </Tooltip>
              <Popup>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy-900">{label}</p>
                      <p className="text-xs font-medium text-slate-500">
                        {humanizeType(node.type)} &bull;{' '}
                        {node.floor === 'fob' ? 'FOB Level' : 'Ground Level'}
                      </p>
                    </div>
                  </div>
                  {node.qrCode && (
                    <p className="mt-1.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-navy-800">
                      QR: {node.qrCode}
                    </p>
                  )}
                  {node.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {node.description}
                    </p>
                  )}
                  {(onSetStart || onSetEnd) && (
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      {onSetStart && (
                        <button
                          onClick={() => onSetStart(node.nodeKey)}
                          className="rounded-md bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Set Start (A)
                        </button>
                      )}
                      {onSetEnd && (
                        <button
                          onClick={() => onSetEnd(node.nodeKey)}
                          className="rounded-md bg-rail-600 px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-rail-700"
                        >
                          Navigate Here (B)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
