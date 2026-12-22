/**
 * RailAssist A* (A-Star) Indoor Shortest-Path Navigation Algorithm
 *
 * Represents the railway station as a weighted directed/undirected graph:
 * - Nodes: Entrances, Exits, Platforms, Facilities, Stairs, Lifts, Escalators, Ramps, FOBs
 * - Edges: Walkways, Stairs, Lifts, Escalators, Ramps, FOB Bridges, Platform Walks
 *
 * Supports:
 * - Accessibility-friendly routing (avoids stairs & escalators; uses lifts & ramps)
 * - Dynamic blocked-path avoidance
 * - Admissible Euclidean heuristic scaled to meters
 * - Nearest facility search
 * - Vector-based turn-by-turn navigation instructions
 */

const NORMAL_SPEED_MPS = 1.25; // ~75 meters/minute
const ACCESSIBLE_SPEED_MPS = 0.85; // ~51 meters/minute
const BRISK_SPEED_MPS = 1.65; // Catch-My-Train brisk pace (~99 meters/minute)

function heuristic(a, b) {
  // Coordinates are in schematic pixels (1000 x 620). ~0.22 m/px keeps heuristic admissible.
  const dx = (a.x || 0) - (b.x || 0);
  const dy = (a.y || 0) - (b.y || 0);
  const floorPenalty = a.floor !== b.floor ? 12 : 0;
  return Math.sqrt(dx * dx + dy * dy) * 0.2 + floorPenalty;
}

function getTurnDirection(prevNode, currNode, nextNode) {
  if (!prevNode || !currNode || !nextNode) return 'straight';
  if (currNode.floor !== nextNode.floor || prevNode.floor !== currNode.floor) {
    return 'floor_change';
  }
  const v1x = currNode.x - prevNode.x;
  const v1y = currNode.y - prevNode.y;
  const v2x = nextNode.x - currNode.x;
  const v2y = nextNode.y - currNode.y;

  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 < 1 || mag2 < 1) return 'straight';

  const dot = (v1x * v2x + v1y * v2y) / (mag1 * mag2);
  const clamped = Math.max(-1, Math.min(1, dot));
  const angleDeg = (Math.acos(clamped) * 180) / Math.PI;
  if (angleDeg < 28) return 'straight';

  // In SVG/screen coords (y increases downward), positive cross => turn right
  const cross = v1x * v2y - v1y * v2x;
  if (angleDeg > 145) return 'uturn';
  return cross > 0 ? 'right' : 'left';
}

function buildInstructionText(edge, fromNode, toNode, turn) {
  const dist = Math.round(edge.distanceMeters);
  if (edge.pathType === 'lift') {
    const dir = toNode.floor === 'fob' ? 'up to Foot Overbridge level' : 'down to Ground / Platform level';
    return `Take the Lift ${dir} toward ${toNode.label} (${dist} m).`;
  }
  if (edge.pathType === 'stairs') {
    const dir = toNode.floor === 'fob' ? 'up to Foot Overbridge level' : 'down to Ground / Platform level';
    return `Take the Stairs ${dir} toward ${toNode.label} (${dist} m).`;
  }
  if (edge.pathType === 'escalator') {
    const dir = toNode.floor === 'fob' ? 'up to Foot Overbridge level' : 'down to Ground / Platform level';
    return `Take the Escalator ${dir} toward ${toNode.label} (${dist} m).`;
  }
  if (edge.pathType === 'ramp') {
    const dir = toNode.floor === 'fob' ? 'up to Foot Overbridge level' : 'down to Ground / Platform level';
    return `Use the wheelchair Ramp ${dir} toward ${toNode.label} (${dist} m).`;
  }
  if (edge.pathType === 'fob_bridge') {
    return `Walk across the Foot Overbridge toward ${toNode.label} (${dist} m).`;
  }
  if (edge.pathType === 'platform_walk') {
    const turnPrefix =
      turn === 'left' ? 'Turn left and walk' : turn === 'right' ? 'Turn right and walk' : 'Continue';
    return `${turnPrefix} along the platform to ${toNode.label} (${dist} m).`;
  }
  const prefix =
    turn === 'left'
      ? 'Turn left and walk'
      : turn === 'right'
        ? 'Turn right and walk'
        : turn === 'uturn'
          ? 'Turn around and walk'
          : 'Walk straight';
  return `${prefix} toward ${toNode.label} (${dist} m).`;
}

function buildAdjacency(nodes, edges, options = {}) {
  const { accessibleOnly = false, blockedEdgeKeys = new Set() } = options;
  const nodeMap = new Map(nodes.map((n) => [n.nodeKey, n]));
  const adj = new Map();
  for (const n of nodes) adj.set(n.nodeKey, []);

  for (const edge of edges) {
    if (edge.isBlocked || blockedEdgeKeys.has(edge.edgeKey)) continue;
    if (accessibleOnly) {
      if (!edge.isAccessible) continue;
      if (edge.pathType === 'stairs' || edge.pathType === 'escalator') continue;
    }
    if (!nodeMap.has(edge.fromNode) || !nodeMap.has(edge.toNode)) continue;

    adj.get(edge.fromNode).push({ to: edge.toNode, edge });
    if (edge.bidirectional !== false) {
      adj.get(edge.toNode).push({ to: edge.fromNode, edge });
    }
  }

  return { nodeMap, adj };
}

/**
 * Compute optimal path between startNodeKey and goalNodeKey using A*.
 */
export function findShortestPath(nodes, edges, startNodeKey, goalNodeKey, options = {}) {
  const { accessibleOnly = false, brisk = false, blockedEdgeKeys = new Set() } = options;
  const { nodeMap, adj } = buildAdjacency(nodes, edges, { accessibleOnly, blockedEdgeKeys });

  const startNode = nodeMap.get(startNodeKey);
  const goalNode = nodeMap.get(goalNodeKey);

  if (!startNode || !goalNode) {
    return {
      found: false,
      reason: 'Start or destination node does not exist in this station graph.',
    };
  }

  if (startNodeKey === goalNodeKey) {
    return {
      found: true,
      nodes: [startNode],
      edges: [],
      distanceMeters: 0,
      estimatedSeconds: 0,
      briskSeconds: 0,
      accessibleOnly,
      usesLiftOrRamp: false,
      usesStairs: false,
      exploredCount: 1,
      instructions: [
        {
          step: 1,
          type: 'arrive',
          turn: 'arrive',
          pathType: 'walkway',
          fromNode: startNodeKey,
          toNode: goalNodeKey,
          fromLabel: startNode.label,
          toLabel: goalNode.label,
          floor: startNode.floor,
          distanceMeters: 0,
          estimatedSeconds: 0,
          text: `You are already at ${goalNode.label}.`,
        },
      ],
    };
  }

  const openSet = new Set([startNodeKey]);
  const closedSet = new Set();
  const cameFrom = new Map(); // nodeKey -> { prevKey, edge }

  const gScore = new Map();
  const fScore = new Map();
  for (const n of nodes) {
    gScore.set(n.nodeKey, Infinity);
    fScore.set(n.nodeKey, Infinity);
  }
  gScore.set(startNodeKey, 0);
  fScore.set(startNodeKey, heuristic(startNode, goalNode));

  let exploredCount = 0;

  while (openSet.size > 0) {
    // Pick node in openSet with lowest fScore
    let current = null;
    let lowestF = Infinity;
    for (const key of openSet) {
      const score = fScore.get(key);
      if (score < lowestF) {
        lowestF = score;
        current = key;
      }
    }

    if (current === null) break;
    exploredCount += 1;

    if (current === goalNodeKey) {
      // Reconstruct path
      const pathKeys = [current];
      const pathEdges = [];
      let cursor = current;
      while (cameFrom.has(cursor)) {
        const prev = cameFrom.get(cursor);
        pathEdges.unshift(prev.edge);
        pathKeys.unshift(prev.prevKey);
        cursor = prev.prevKey;
      }

      const pathNodes = pathKeys.map((k) => nodeMap.get(k));
      const speed = accessibleOnly
        ? ACCESSIBLE_SPEED_MPS
        : brisk
          ? BRISK_SPEED_MPS
          : NORMAL_SPEED_MPS;

      let totalDistance = 0;
      let totalSeconds = 0;
      let briskSeconds = 0;
      let usesLiftOrRamp = false;
      let usesStairs = false;
      const instructions = [];

      instructions.push({
        step: 1,
        type: 'start',
        turn: 'start',
        pathType: 'start',
        fromNode: pathNodes[0].nodeKey,
        toNode: pathNodes[0].nodeKey,
        fromLabel: pathNodes[0].label,
        toLabel: pathNodes[0].label,
        floor: pathNodes[0].floor,
        distanceMeters: 0,
        estimatedSeconds: 0,
        text: `Start at ${pathNodes[0].label} (${pathNodes[0].floor === 'fob' ? 'Foot Overbridge Level' : 'Ground Level'}).`,
      });

      for (let i = 0; i < pathEdges.length; i += 1) {
        const edge = pathEdges[i];
        const fromNode = pathNodes[i];
        const toNode = pathNodes[i + 1];
        const prevNode = i > 0 ? pathNodes[i - 1] : null;
        const turn = getTurnDirection(prevNode, fromNode, toNode);

        if (edge.pathType === 'lift' || edge.pathType === 'ramp') usesLiftOrRamp = true;
        if (edge.pathType === 'stairs') usesStairs = true;

        const baseWait = edge.pathType === 'lift' ? 18 : edge.pathType === 'stairs' ? 6 : 0;
        const segSeconds = Math.round(edge.distanceMeters / speed) + baseWait;
        const segBrisk = Math.round(edge.distanceMeters / BRISK_SPEED_MPS) + (edge.pathType === 'lift' ? 15 : 4);

        totalDistance += edge.distanceMeters;
        totalSeconds += segSeconds;
        briskSeconds += segBrisk;

        instructions.push({
          step: instructions.length + 1,
          type: 'move',
          turn,
          pathType: edge.pathType,
          edgeKey: edge.edgeKey,
          fromNode: fromNode.nodeKey,
          toNode: toNode.nodeKey,
          fromLabel: fromNode.label,
          toLabel: toNode.label,
          floor: toNode.floor,
          distanceMeters: Math.round(edge.distanceMeters),
          estimatedSeconds: segSeconds,
          isAccessible: edge.isAccessible,
          text: buildInstructionText(edge, fromNode, toNode, turn),
        });
      }

      instructions.push({
        step: instructions.length + 1,
        type: 'arrive',
        turn: 'arrive',
        pathType: 'arrive',
        fromNode: goalNodeKey,
        toNode: goalNodeKey,
        fromLabel: goalNode.label,
        toLabel: goalNode.label,
        floor: goalNode.floor,
        distanceMeters: 0,
        estimatedSeconds: 0,
        text: `Arrive at ${goalNode.label}.`,
      });

      return {
        found: true,
        algorithm: 'A* (A-Star Shortest Path)',
        nodes: pathNodes,
        edges: pathEdges,
        distanceMeters: Math.round(totalDistance),
        estimatedSeconds: Math.round(totalSeconds),
        briskSeconds: Math.round(briskSeconds),
        accessibleOnly,
        usesLiftOrRamp,
        usesStairs,
        exploredCount,
        instructions,
      };
    }

    openSet.delete(current);
    closedSet.add(current);

    const neighbors = adj.get(current) || [];
    for (const { to, edge } of neighbors) {
      if (closedSet.has(to)) continue;

      // Slight preference penalty for stairs when both stairs & walkway exist,
      // and small preference for ramps/lifts in accessible mode
      let edgeCost = edge.distanceMeters;
      if (accessibleOnly && edge.pathType === 'lift') edgeCost += 4;
      if (!accessibleOnly && edge.pathType === 'lift') edgeCost += 12; // lifts have minor wait time

      const tentativeG = gScore.get(current) + edgeCost;
      if (tentativeG < gScore.get(to)) {
        cameFrom.set(to, { prevKey: current, edge });
        gScore.set(to, tentativeG);
        fScore.set(to, tentativeG + heuristic(nodeMap.get(to), goalNode));
        if (!openSet.has(to)) openSet.add(to);
      }
    }
  }

  return {
    found: false,
    accessibleOnly,
    exploredCount,
    reason: accessibleOnly
      ? 'No step-free accessible route is currently open between these locations. Try checking blocked lifts/ramps or disabling accessibility-only mode.'
      : 'No open path found between these locations. One or more connecting corridors may be temporarily blocked.',
  };
}

/**
 * Find the nearest reachable facility of a given type using A* shortest paths.
 */
export function findNearestFacility(nodes, edges, startNodeKey, facilityType, options = {}) {
  const candidates = nodes.filter(
    (n) => n.type === facilityType && (!options.accessibleOnly || n.isAccessible !== false)
  );

  if (candidates.length === 0) {
    return {
      found: false,
      reason: `No ${facilityType.replace(/_/g, ' ')} found at this station.`,
    };
  }

  let best = null;
  for (const candidate of candidates) {
    const result = findShortestPath(nodes, edges, startNodeKey, candidate.nodeKey, options);
    if (result.found && (!best || result.distanceMeters < best.distanceMeters)) {
      best = { ...result, targetNode: candidate };
    }
  }

  if (!best) {
    return {
      found: false,
      reason: `No reachable ${facilityType.replace(/_/g, ' ')} from your current location.`,
    };
  }

  return best;
}
