import {
  CorridorZone,
  GRAPH_EDGES,
  GRAPH_NODES,
  NodeId,
  ROOM_MAP,
  RoomId,
} from '@/data/floorGraph';
import { Language, translations } from '@/data/translations';

export interface DirectionStep {
  id: string;
  action: 'start' | 'straight' | 'left' | 'right' | 'uturn' | 'arrive';
  distance: number;
  text: string;
  nodeId: NodeId;
}

export interface NavigationResult {
  start: RoomId;
  destination: RoomId;
  path: NodeId[];
  totalDistance: number;
  estimatedSeconds: number;
  steps: DirectionStep[];
}

interface Neighbor {
  to: NodeId;
  distance: number;
  corridor: CorridorZone;
}

type AdjacencyList = Record<NodeId, Neighbor[]>;

function buildAdjacencyList(): AdjacencyList {
  const adj = {} as AdjacencyList;
  (Object.keys(GRAPH_NODES) as NodeId[]).forEach((id) => {
    adj[id] = [];
  });

  for (const edge of GRAPH_EDGES) {
    adj[edge.from].push({
      to: edge.to,
      distance: edge.distance,
      corridor: edge.corridor,
    });
    adj[edge.to].push({
      to: edge.from,
      distance: edge.distance,
      corridor: edge.corridor,
    });
  }

  return adj;
}

const ADJACENCY_LIST = buildAdjacencyList();

/**
 * Runs Dijkstra's shortest-path algorithm on the CSE Block Ground Floor graph.
 */
export function findShortestPath(
  start: RoomId,
  destination: RoomId,
  lang: Language = 'en'
): NavigationResult {
  const t = translations[lang];

  if (start === destination) {
    return {
      start,
      destination,
      path: [start],
      totalDistance: 0,
      estimatedSeconds: 0,
      steps: [
        {
          id: 'same-loc',
          action: 'arrive',
          distance: 0,
          text: t.sameLocationMsg,
          nodeId: destination,
        },
      ],
    };
  }

  const distances = {} as Record<NodeId, number>;
  const previous = {} as Record<NodeId, NodeId | null>;
  const edgeUsed = {} as Record<NodeId, Neighbor | null>;
  const unvisited = new Set<NodeId>(Object.keys(GRAPH_NODES) as NodeId[]);

  for (const id of unvisited) {
    distances[id] = Infinity;
    previous[id] = null;
    edgeUsed[id] = null;
  }
  distances[start] = 0;

  while (unvisited.size > 0) {
    // Pick unvisited node with smallest tentative distance
    let current: NodeId | null = null;
    let smallestDist = Infinity;
    for (const nodeId of unvisited) {
      if (distances[nodeId] < smallestDist) {
        smallestDist = distances[nodeId];
        current = nodeId;
      }
    }

    if (current === null || smallestDist === Infinity) {
      break;
    }
    if (current === destination) {
      break;
    }

    unvisited.delete(current);

    for (const neighbor of ADJACENCY_LIST[current]) {
      if (!unvisited.has(neighbor.to)) continue;
      const candidateDist = distances[current] + neighbor.distance;
      if (candidateDist < distances[neighbor.to]) {
        distances[neighbor.to] = candidateDist;
        previous[neighbor.to] = current;
        edgeUsed[neighbor.to] = neighbor;
      }
    }
  }

  // Reconstruct path from destination back to start
  const path: NodeId[] = [];
  let cursor: NodeId | null = destination;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = previous[cursor];
  }

  // Fallback check if unreachable
  if (path[0] !== start) {
    return {
      start,
      destination,
      path: [],
      totalDistance: 0,
      estimatedSeconds: 0,
      steps: [],
    };
  }

  const totalDistance = distances[destination];
  // Average indoor walking speed ~ 1.2 m/s
  const estimatedSeconds = Math.max(5, Math.round(totalDistance / 1.2));
  const steps = buildTurnByTurnSteps(path, start, destination, lang);

  return {
    start,
    destination,
    path,
    totalDistance,
    estimatedSeconds,
    steps,
  };
}

interface RawSegment {
  from: NodeId;
  to: NodeId;
  dx: number;
  dy: number;
  distance: number;
  corridor: CorridorZone;
}

function getEdgeInfo(from: NodeId, to: NodeId): Neighbor {
  const found = ADJACENCY_LIST[from].find((n) => n.to === to);
  if (found) return found;
  return { to, distance: 5, corridor: 'mainSouth' };
}

function unitDir(dx: number, dy: number): { ux: number; uy: number } {
  const len = Math.hypot(dx, dy) || 1;
  return { ux: Math.round(dx / len), uy: Math.round(dy / len) };
}

function buildTurnByTurnSteps(
  path: NodeId[],
  start: RoomId,
  destination: RoomId,
  lang: Language
): DirectionStep[] {
  const t = translations[lang];
  const startName = ROOM_MAP[start].shortLabel[lang];
  const destName = ROOM_MAP[destination].shortLabel[lang];

  const steps: DirectionStep[] = [
    {
      id: 'step-start',
      action: 'start',
      distance: 0,
      text: t.stepStart(startName),
      nodeId: start,
    },
  ];

  // 1. Build raw orthogonal segments along the path
  const rawSegments: RawSegment[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = GRAPH_NODES[path[i]];
    const b = GRAPH_NODES[path[i + 1]];
    const edge = getEdgeInfo(path[i], path[i + 1]);
    const dir = unitDir(b.x - a.x, b.y - a.y);
    rawSegments.push({
      from: path[i],
      to: path[i + 1],
      dx: dir.ux,
      dy: dir.uy,
      distance: edge.distance,
      corridor: edge.corridor,
    });
  }

  // 2. Merge consecutive collinear segments into single straight legs
  const mergedSegments: RawSegment[] = [];
  for (const seg of rawSegments) {
    const prev = mergedSegments[mergedSegments.length - 1];
    if (prev && prev.dx === seg.dx && prev.dy === seg.dy) {
      prev.to = seg.to;
      prev.distance += seg.distance;
      // Prefer named interior corridor over room entry corridor when merging
      if (GRAPH_NODES[seg.from].type === 'junction') {
        prev.corridor = seg.corridor;
      }
    } else {
      mergedSegments.push({ ...seg });
    }
  }

  // 3. Convert merged segments into turn-by-turn steps
  mergedSegments.forEach((seg, index) => {
    const corridorLabel = t.corridorLabels[seg.corridor];
    if (index === 0) {
      steps.push({
        id: `step-leg-${index}`,
        action: 'straight',
        distance: seg.distance,
        text: t.stepGoStraight(seg.distance, corridorLabel),
        nodeId: seg.to,
      });
      return;
    }

    const prev = mergedSegments[index - 1];
    // Screen coordinate cross product (+x right, +y down):
    // cross < 0 => Left turn, cross > 0 => Right turn
    const cross = prev.dx * seg.dy - prev.dy * seg.dx;
    const dot = prev.dx * seg.dx + prev.dy * seg.dy;

    let action: DirectionStep['action'] = 'straight';
    let text = t.stepGoStraight(seg.distance, corridorLabel);

    if (cross < 0) {
      action = 'left';
      text = t.stepTurnLeft(seg.distance, corridorLabel);
    } else if (cross > 0) {
      action = 'right';
      text = t.stepTurnRight(seg.distance, corridorLabel);
    } else if (dot < 0) {
      action = 'uturn';
      text = t.stepTurnAround(seg.distance, corridorLabel);
    }

    steps.push({
      id: `step-leg-${index}`,
      action,
      distance: seg.distance,
      text,
      nodeId: seg.to,
    });
  });

  steps.push({
    id: 'step-arrive',
    action: 'arrive',
    distance: 0,
    text: t.stepArrive(destName),
    nodeId: destination,
  });

  return steps;
}

/**
 * Builds a natural spoken sentence for Navi AI combining floor info and key turns.
 */
export function buildAiSpokenRoute(
  result: NavigationResult,
  lang: Language = 'en'
): string {
  const destRoom = ROOM_MAP[result.destination];
  const destName = destRoom.shortLabel[lang];
  const floorName = destRoom.floorLabel[lang];

  if (result.start === result.destination) {
    return lang === 'kn'
      ? `ನೀವು ಈಗಾಗಲೇ ${destName} ನಲ್ಲಿಯೇ ಇದ್ದೀರಿ!`
      : `You are already at ${destName}!`;
  }

  const moveSteps = result.steps.filter(
    (s) => s.action !== 'start' && s.action !== 'arrive'
  );

  if (lang === 'kn') {
    const clauses = moveSteps.map((step) => {
      if (step.action === 'straight') return `ನೇರವಾಗಿ ${step.distance} ಮೀಟರ್ ನಡೆಯಿರಿ`;
      if (step.action === 'left') return `ಎಡಕ್ಕೆ ತಿರುಗಿ ${step.distance} ಮೀಟರ್ ನಡೆಯಿರಿ`;
      if (step.action === 'right') return `ಬಲಕ್ಕೆ ತಿರುಗಿ ${step.distance} ಮೀಟರ್ ನಡೆಯಿರಿ`;
      return `ಹಿಂದಕ್ಕೆ ತಿರುಗಿ ${step.distance} ಮೀಟರ್ ನಡೆಯಿರಿ`;
    });
    return `${destName} ${floorName} ಯಲ್ಲಿದೆ, ${clauses.join(', ನಂತರ ')}. ಒಟ್ಟು ದೂರ ${result.totalDistance} ಮೀಟರ್.`;
  }

  const clauses = moveSteps.map((step) => {
    if (step.action === 'straight') return `go straight ${step.distance} meters`;
    if (step.action === 'left') return `turn left and walk ${step.distance} meters`;
    if (step.action === 'right') return `turn right and walk ${step.distance} meters`;
    return `turn around and walk ${step.distance} meters`;
  });

  return `${destName} is on ${floorName}, ${clauses.join(', then ')}. Total distance is ${result.totalDistance} meters.`;
}

