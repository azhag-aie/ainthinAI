import { FLAGSHIP_POEMS, KNOWLEDGE_GRAPH } from '../data/corpus';
import { THINAI_ORDER } from '../data/tolkappiyamMatrix';
import type {
  GraphEdge,
  GraphNode,
  KnowledgeGraphData,
  PoemRecord,
  ThinaiId,
} from '../data/types';

export interface ShortestPathResult {
  found: boolean;
  nodeIds: string[];
  edges: GraphEdge[];
  hops: number;
}

export interface AnthologyThinaiProfile {
  work: string;
  totalPoems: number;
  counts: Record<ThinaiId, number>;
  proportions: Record<ThinaiId, number>; // 0..1 normalized
}

export interface HubNodeMetric {
  node: GraphNode;
  degree: number;
}

type AdjacencyList = Record<string, { neighbor: string; edge: GraphEdge }[]>;

const adjacencyCache = new WeakMap<KnowledgeGraphData, AdjacencyList>();

function getAdjacency(graph: KnowledgeGraphData): AdjacencyList {
  let adj = adjacencyCache.get(graph);
  if (adj) return adj;
  adj = Object.create(null) as AdjacencyList;
  for (const node of graph.nodes) adj[node.id] = [];
  for (const edge of graph.edges) {
    adj[edge.source]?.push({ neighbor: edge.target, edge });
    adj[edge.target]?.push({ neighbor: edge.source, edge });
  }
  adjacencyCache.set(graph, adj);
  return adj;
}

/**
 * Unweighted BFS shortest path between any two entities in the knowledge graph.
 */
export function findShortestPath(
  startId: string,
  targetId: string,
  graph: KnowledgeGraphData = KNOWLEDGE_GRAPH,
): ShortestPathResult {
  if (!graph.nodeMap[startId] || !graph.nodeMap[targetId]) {
    return { found: false, nodeIds: [], edges: [], hops: 0 };
  }
  if (startId === targetId) {
    return { found: true, nodeIds: [startId], edges: [], hops: 0 };
  }

  const adj = getAdjacency(graph);

  const visited = new Set<string>([startId]);
  const parent = new Map<string, { prev: string; edge: GraphEdge }>();
  const queue: string[] = [startId];
  let head = 0;

  while (head < queue.length) {
    const curr = queue[head++];
    if (curr === targetId) break;
    for (const item of adj[curr] ?? []) {
      if (!visited.has(item.neighbor)) {
        visited.add(item.neighbor);
        parent.set(item.neighbor, { prev: curr, edge: item.edge });
        queue.push(item.neighbor);
      }
    }
  }

  if (!parent.has(targetId)) {
    return { found: false, nodeIds: [], edges: [], hops: 0 };
  }

  const nodeIds: string[] = [targetId];
  const pathEdges: GraphEdge[] = [];
  let cursor = targetId;
  while (cursor !== startId) {
    const step = parent.get(cursor)!;
    pathEdges.push(step.edge);
    nodeIds.push(step.prev);
    cursor = step.prev;
  }

  nodeIds.reverse();
  pathEdges.reverse();

  return {
    found: true,
    nodeIds,
    edges: pathEdges,
    hops: pathEdges.length,
  };
}

/**
 * Computes normalized 5-Thinai ecological proportions per Sangam anthology
 * for 5-bar horizontal comparison charts (avoiding distorted radar/spider plots).
 */
export function computeAnthologyProfiles(
  poems: PoemRecord[] = FLAGSHIP_POEMS,
): AnthologyThinaiProfile[] {
  const byWork = new Map<string, PoemRecord[]>();
  for (const poem of poems) {
    const bucket = byWork.get(poem.work) ?? [];
    bucket.push(poem);
    byWork.set(poem.work, bucket);
  }

  const profiles: AnthologyThinaiProfile[] = [];
  for (const [work, list] of byWork.entries()) {
    const counts: Record<ThinaiId, number> = {
      kurinji: 0,
      mullai: 0,
      marutam: 0,
      neytal: 0,
      palai: 0,
    };
    for (const p of list) {
      counts[p.thinai] += 1;
    }
    const total = list.length || 1;
    const proportions: Record<ThinaiId, number> = {
      kurinji: counts.kurinji / total,
      mullai: counts.mullai / total,
      marutam: counts.marutam / total,
      neytal: counts.neytal / total,
      palai: counts.palai / total,
    };
    profiles.push({
      work,
      totalPoems: list.length,
      counts,
      proportions,
    });
  }

  profiles.sort((a, b) => b.totalPoems - a.totalPoems);
  return profiles;
}

export function computeOverallThinaiCounts(
  poems: PoemRecord[] = FLAGSHIP_POEMS,
): { thinai: ThinaiId; count: number; ratio: number }[] {
  const counts: Record<ThinaiId, number> = {
    kurinji: 0,
    mullai: 0,
    marutam: 0,
    neytal: 0,
    palai: 0,
  };
  for (const p of poems) {
    counts[p.thinai] += 1;
  }
  const total = poems.length || 1;
  return THINAI_ORDER.map((t) => ({
    thinai: t,
    count: counts[t],
    ratio: counts[t] / total,
  }));
}

export function getTopCentralityHubs(
  limit = 6,
  graph: KnowledgeGraphData = KNOWLEDGE_GRAPH,
): HubNodeMetric[] {
  return [...graph.nodes]
    .filter((n) => n.type !== 'thinai')
    .sort((a, b) => b.degree - a.degree)
    .slice(0, limit)
    .map((node) => ({ node, degree: node.degree }));
}
