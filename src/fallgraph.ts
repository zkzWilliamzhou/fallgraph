/**
 * fallgraph - 价值网络地图
 * 
 * Generate value chain diagrams from requirements to implementation to user value.
 */

export interface ValueNode {
  id: string;
  type: 'requirement' | 'implementation' | 'value';
  label: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  weight: number;  // 0-1 impact weight
  dependencies: string[];
  metadata?: Record<string, unknown>;
}

export interface ValueEdge {
  id: string;
  source: string;
  target: string;
  type: 'contributes-to' | 'blocks' | 'requires' | 'validates';
  strength: number;  // 0-1 connection strength
  description: string;
}

export interface ValueMap {
  nodes: ValueNode[];
  edges: ValueEdge[];
  title: string;
}

export interface VisualizationOptions {
  theme: 'light' | 'dark';
  showWeights: boolean;
  clusterBy: 'type' | 'priority' | 'none';
  format: 'mermaid' | 'html';
  direction: 'TB' | 'LR' | 'BT' | 'RL';
}

export class FallGraphGenerator {
  private nodes: Map<string, ValueNode> = new Map();
  private edges: Map<string, ValueEdge> = new Map();
  private title = 'Value Chain Map';

  addNode(node: ValueNode): void {
    this.nodes.set(node.id, node);
  }

  addEdge(edge: ValueEdge): void {
    this.edges.set(edge.id, edge);
  }

  setTitle(title: string): void {
    this.title = title;
  }

  generate(options: VisualizationOptions = {}): string {
    const opts: VisualizationOptions = {
      theme: 'light',
      showWeights: true,
      clusterBy: 'type',
      format: 'mermaid',
      direction: 'TB',
      ...options
    };

    if (opts.format === 'mermaid') {
      return this.generateMermaid(opts);
    }
    return this.generateHTML(opts);
  }

  private generateMermaid(opts: VisualizationOptions): string {
    const lines: string[] = [];
    
    lines.push(`graph ${opts.direction}`);
    lines.push(`  title "${this.title}"`);
    
    // Group nodes by type if configured
    if (opts.clusterBy === 'type') {
      const typeGroups = new Map<string, ValueNode[]>();
      
      for (const node of this.nodes.values()) {
        const group = node.type;
        if (!typeGroups.has(group)) {
          typeGroups.set(group, []);
        }
        typeGroups.get(group)!.push(node);
      }
      
      for (const [groupName, nodes] of typeGroups) {
        const safeName = groupName.replace(/[^a-zA-Z0-9]/g, '_');
        lines.push(`  subgraph ${safeName}["${groupName.toUpperCase()}"]`);
        
        for (const node of nodes) {
          const nodeId = this.sanitizeId(node.id);
          const label = opts.showWeights 
            ? `${node.label}\n[${node.weight.toFixed(2)}]`
            : node.label;
          
          const style = this.getNodeStyle(node, opts.theme);
          lines.push(`    ${nodeId}["${label}"]${style}`);
        }
        lines.push('  end');
      }
    } else {
      for (const node of this.nodes.values()) {
        const nodeId = this.sanitizeId(node.id);
        const label = opts.showWeights 
          ? `${node.label}\n[${node.weight.toFixed(2)}]`
          : node.label;
        const style = this.getNodeStyle(node, opts.theme);
        lines.push(`  ${nodeId}["${label}"]${style}`);
      }
    }
    
    // Add edges
    for (const edge of this.edges.values()) {
      const sourceId = this.sanitizeId(edge.source);
      const targetId = this.sanitizeId(edge.target);
      lines.push(`  ${sourceId} -->|${edge.strength.toFixed(2)}| ${targetId}`);
    }
    
    return lines.join('\n');
  }

  private generateHTML(opts: VisualizationOptions): string {
    const mermaid = this.generateMermaid(opts);
    return `
<!DOCTYPE html>
<html>
<head>
  <title>${this.title}</title>
  <script type="module">
    import mermaidAPI from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
    mermaidAPI.initialize({ startOnLoad: true });
  </script>
</head>
<body>
  <div class="mermaid">
${mermaid}
  </div>
</body>
</html>`;
  }

  private sanitizeId(id: string): string {
    return id.replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  private getNodeStyle(node: ValueNode, theme: string): string {
    const colors = {
      light: {
        requirement: '#3498db',
        implementation: '#2ecc71', 
        value: '#e74c3c'
      },
      dark: {
        requirement: '#9b59b6',
        implementation: '#1abc9c',
        value: '#e67e22'
      }
    };
    
    const color = colors[theme][node.type] || '#95a5a6';
    return `[style fill:#${color.replace('#', '')},stroke:#333,stroke-width:2px]`;
  }

  analyze(): { totalWeight: number; criticalNodes: string[]; bottlenecks: string[] } {
    const totalWeight = Array.from(this.nodes.values())
      .reduce((sum, n) => sum + n.weight, 0);
    
    const criticalNodes = Array.from(this.nodes.values())
      .filter(n => n.priority === 'critical' || n.weight > 0.8)
      .map(n => n.id);
    
    const depCounts = Array.from(this.nodes.values())
      .reduce((acc, n) => {
        acc[n.id] = (acc[n.id] || 0) + n.dependencies.length;
        return acc;
      }, {} as Record<string, number>);
    
    const bottlenecks = Object.entries(depCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([id]) => id);
    
    return { totalWeight, criticalNodes, bottlenecks };
  }

  getMetrics(): { nodes: number; edges: number; density: number } {
    const nodeCount = this.nodes.size;
    const edgeCount = this.edges.size;
    const maxEdges = nodeCount * (nodeCount - 1);
    const density = maxEdges > 0 ? edgeCount / maxEdges : 0;
    
    return { nodes: nodeCount, edges: edgeCount, density };
  }
}

export function createNode(
  id: string,
  type: ValueNode['type'],
  label: string,
  options: Partial<ValueNode> = {}
): ValueNode {
  return {
    id,
    type,
    label,
    description: label,
    priority: 'medium',
    weight: 0.5,
    dependencies: [],
    ...options
  };
}

export function createEdge(
  id: string,
  source: string,
  target: string,
  options: Partial<ValueEdge> = {}
): ValueEdge {
  return {
    id,
    source,
    target,
    type: 'contributes-to',
    strength: 0.5,
    description: `${source} -> ${target}`,
    ...options
  };
}

export default FallGraphGenerator;