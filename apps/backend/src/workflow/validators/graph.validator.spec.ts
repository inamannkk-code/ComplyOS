import { validateWorkflowGraph } from './graph.validator';

describe('GraphValidator', () => {
  it('should return true for valid acyclic graphs starting with Start', () => {
    const definition = {
      nodes: [
        { id: '1', type: 'Start' },
        { id: '2', type: 'Task' },
        { id: '3', type: 'End' },
      ],
      edges: [
        { source: '1', target: '2' },
        { source: '2', target: '3' },
      ],
    };
    expect(validateWorkflowGraph(definition).isValid).toBe(true);
  });

  it('should return false if Start node is missing', () => {
    const definition = {
      nodes: [
        { id: '2', type: 'Task' },
        { id: '3', type: 'End' },
      ],
      edges: [{ source: '2', target: '3' }],
    };
    const result = validateWorkflowGraph(definition);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Start node');
  });

  it('should return false if a circular dependency is detected', () => {
    const definition = {
      nodes: [
        { id: '1', type: 'Start' },
        { id: '2', type: 'Task' },
        { id: '3', type: 'Approval' },
      ],
      edges: [
        { source: '1', target: '2' },
        { source: '2', target: '3' },
        { source: '3', target: '2' },
      ],
    };
    const result = validateWorkflowGraph(definition);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Circular dependency');
  });
});
