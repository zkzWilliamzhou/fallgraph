#!/usr/bin/env node

/**
 * CLI for fallgraph - 价值网络地图
 */

import { FallGraphGenerator, createNode, createEdge } from './src/fallgraph.js';

interface Args {
  input?: string;
  output?: string;
  format?: string;
  help?: boolean;
}

function parseArgs(): Args {
  const args = process.argv.slice(2);
  const result: Args = {};
  
  process.stdin.setEncoding('utf8');
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--input':
      case '-i':
        result.input = args[++i];
        break;
      case '--output':
      case '-o':
        result.output = args[++i];
        break;
      case '--format':
      case '-f':
        result.format = args[++i];
        break;
      case '--help':
      case '-h':
        result.help = true;
        break;
    }
  }
  
  return result;
}

function printHelp(): void {
  console.log(`
fallgraph - 价值网络地图

用法:
  fallgraph -i data.json -o chart.mmd      # 从JSON生成Mermaid图
  fallgraph -i data.json -f html -o report.html  # 生成HTML报告
  fallgraph analyze -i data.json           # 分析价值链

选项:
  -i, --input <path>   输入JSON文件
  -o, --output <path>  输出文件
  -f, --format <fmt>   输出格式: mermaid/html
  -h, --help           显示帮助
`);
}

async function main(): Promise<void> {
  const args = parseArgs();
  
  if (args.help || !args.input) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }
  
  try {
    const fs = await import('fs');
    const data = JSON.parse(fs.readFileSync(args.input!, 'utf-8'));
    
    const generator = new FallGraphGenerator();
    generator.setTitle(data.title || 'Value Chain Map');
    
    // Add nodes
    for (const node of data.nodes || []) {
      generator.addNode(createNode(
        node.id,
        node.type,
        node.label,
        {
          description: node.description,
          priority: node.priority,
          weight: node.weight,
          dependencies: node.dependencies
        }
      ));
    }
    
    // Add edges
    for (const edge of data.edges || []) {
      generator.addEdge(createEdge(
        edge.id,
        edge.source,
        edge.target,
        {
          type: edge.type,
          strength: edge.strength,
          description: edge.description
        }
      ));
    }
    
    // Generate output
    const options = {
      format: args.format || 'mermaid',
      theme: (process.env.THEME as any) || 'light',
      showWeights: true,
      clusterBy: 'type' as const,
      direction: 'TB' as const
    };
    
    const output = generator.generate(options);
    
    if (args.output) {
      fs.writeFileSync(args.output, output, 'utf-8');
      console.log(`图表已生成: ${args.output}`);
    } else {
      console.log(output);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();