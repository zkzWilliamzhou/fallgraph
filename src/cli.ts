#!/usr/bin/env node
/**
 * fallgraph CLI
 * Generate value chain visualizations from data
 */

import { FallGraphGenerator, ValueNode, ValueEdge, createNode, createEdge } from './fallgraph.js';
import { readFileSync, writeFileSync } from 'fs';

const generator = new FallGraphGenerator();

function showHelp(): void {
  console.log(`
fallgraph - Value Chain Map Generator

Usage:
  fallgraph generate <input.json>  Generate visualization from JSON data
  fallgraph demo                   Generate demo visualization
  fallgraph analyze <input.json>   Analyze value chain metrics
  fallgraph help                   Show this help

Input JSON format:
{
  "title": "My Project Value Chain",
  "nodes": [
    {"id": "req-1", "type": "requirement", "label": "User Auth", "priority": "high", "weight": 0.9}
  ],
  "edges": [
    {"id": "e1", "source": "req-1", "target": "impl-1", "type": "contributes-to", "strength": 0.8}
  ]
}

Options:
  --format mermaid|html    Output format (default: mermaid)
  --theme light|dark       Theme (default: light)
  --output <file>          Output file (default: stdout)
  --direction TB|LR        Graph direction (default: TB)
`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === 'help') {
    showHelp();
    return;
  }

  const command = args[0];
  
  switch (command) {
    case 'generate': {
      const inputFile = args[1];
      const format = args.includes('--format') ? args[args.indexOf('--format') + 1] : 'mermaid';
      const theme = args.includes('--theme') ? args[args.indexOf('--theme') + 1] : 'light';
      const direction = args.includes('--direction') ? args[args.indexOf('--direction') + 1] : 'TB';
      const outputFile = args.includes('--output') ? args[args.indexOf('--output') + 1] : null;

      if (!inputFile) {
        console.error('Error: No input file provided');
        process.exit(1);
      }

      try {
        const data = JSON.parse(readFileSync(inputFile, 'utf-8'));
        
        for (const node of data.nodes || []) {
          generator.addNode(createNode(node.id, node.type, node.label, node));
        }
        
        for (const edge of data.edges || []) {
          generator.addEdge(createEdge(edge.id, edge.source, edge.target, edge));
        }
        
        if (data.title) generator.setTitle(data.title);

        const output = generator.generate({ format: format as any, theme: theme as any, direction: direction as any });
        
        if (outputFile) {
          writeFileSync(outputFile, output);
          console.log(`Output written to ${outputFile}`);
        } else {
          console.log(output);
        }
      } catch (e) {
        console.error('Error:', e);
        process.exit(1);
      }
      break;
    }
    
    case 'demo': {
      // Add demo nodes
      generator.addNode(createNode('req-1', 'requirement', 'User Authentication', { priority: 'high', weight: 0.9 }));
      generator.addNode(createNode('req-2', 'requirement', 'Data Encryption', { priority: 'high', weight: 0.8 }));
      generator.addNode(createNode('impl-1', 'implementation', 'JWT Token Service', { priority: 'high', weight: 0.85 }));
      generator.addNode(createNode('impl-2', 'implementation', 'AES-256 Encryption Module', { priority: 'medium', weight: 0.7 }));
      generator.addNode(createNode('val-1', 'value', 'Secure User Access', { priority: 'critical', weight: 1.0 }));
      generator.addNode(createNode('val-2', 'value', 'Data Protection Compliance', { priority: 'high', weight: 0.9 }));
      
      generator.addEdge(createEdge('e1', 'req-1', 'impl-1'));
      generator.addEdge(createEdge('e2', 'req-2', 'impl-2'));
      generator.addEdge(createEdge('e3', 'impl-1', 'val-1'));
      generator.addEdge(createEdge('e4', 'impl-2', 'val-2'));
      
      generator.setTitle('Authentication System Value Chain');
      
      const format = args.includes('--format') ? args[args.indexOf('--format') + 1] : 'mermaid';
      const theme = args.includes('--theme') ? args[args.indexOf('--theme') + 1] : 'light';
      const output = generator.generate({ format: format as any, theme: theme as any });
      console.log(output);
      break;
    }
    
    case 'analyze': {
      const inputFile = args[1];
      if (!inputFile) {
        console.error('Error: No input file provided');
        process.exit(1);
      }
      
      try {
        const data = JSON.parse(readFileSync(inputFile, 'utf-8'));
        
        for (const node of data.nodes || []) {
          generator.addNode(createNode(node.id, node.type, node.label, node));
        }
        
        for (const edge of data.edges || []) {
          generator.addEdge(createEdge(edge.id, edge.source, edge.target, edge));
        }
        
        const metrics = generator.getMetrics();
        const analysis = generator.analyze();
        
        console.log('=== Value Chain Analysis ===');
        console.log(`Nodes: ${metrics.nodes}`);
        console.log(`Edges: ${metrics.edges}`);
        console.log(`Density: ${(metrics.density * 100).toFixed(1)}%`);
        console.log(`Total Weight: ${analysis.totalWeight.toFixed(2)}`);
        console.log(`Critical Nodes: ${analysis.criticalNodes.join(', ') || 'none'}`);
        console.log(`Bottlenecks: ${analysis.bottlenecks.join(', ') || 'none'}`);
      } catch (e) {
        console.error('Error:', e);
        process.exit(1);
      }
      break;
    }
    
    default:
      console.error(`Unknown command: ${command}`);
      showHelp();
      process.exit(1);
  }
}

main().catch(console.error);