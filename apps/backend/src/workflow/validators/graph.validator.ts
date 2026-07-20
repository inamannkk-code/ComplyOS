interface GraphNode {
  id: string;
  type: string;
}

interface GraphEdge {
  source: string;
  target: string;
}

/**
 * Validates that the visual workflow definition graph is valid and doesn't contain circular dependencies.
 */
export function validateWorkflowGraph(definition: { nodes: GraphNode[]; edges: GraphEdge[] }): {
  isValid: boolean;
  error?: string;
} {
  const nodes = definition?.nodes || [];
  const edges = definition?.edges || [];

  if (nodes.length === 0) {
    return { isValid: false, error: 'Graph must contain at least one node' };
  }

  const startExists = nodes.some((n) => n.type === 'Start');
  if (!startExists) {
    return { isValid: false, error: 'Graph must contain a Start node' };
  }

  const adjList: Record<string, string[]> = {};
  for (const n of nodes) {
    adjList[n.id] = [];
  }

  for (const e of edges) {
    if (!adjList[e.source] || !adjList[e.target]) {
      return { isValid: false, error: `Invalid edge connecting from ${e.source} to ${e.target}` };
    }
    adjList[e.source].push(e.target);
  }

  const visited: Record<string, 'UNVISITED' | 'VISITING' | 'VISITED'> = {};
  for (const n of nodes) {
    visited[n.id] = 'UNVISITED';
  }

  function hasCycle(nodeId: string): boolean {
    visited[nodeId] = 'VISITING';
    const neighbors = adjList[nodeId] || [];
    for (const neighbor of neighbors) {
      if (visited[neighbor] === 'VISITING') {
        return true;
      }
      if (visited[neighbor] === 'UNVISITED') {
        if (hasCycle(neighbor)) {
          return true;
        }
      }
    }
    visited[nodeId] = 'VISITED';
    return false;
  }

  for (const n of nodes) {
    if (visited[n.id] === 'UNVISITED') {
      if (hasCycle(n.id)) {
        return { isValid: false, error: 'Circular dependency detected in graph flows' };
      }
    }
  }

  return { isValid: true };
}
