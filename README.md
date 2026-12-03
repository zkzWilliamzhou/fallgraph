# fallgraph

> **Install note (2026-12-03):** this project is not yet published to npm/PyPI. Install directly from GitHub until the first registry release.

[![Version](https://img.shields.io/npm/v/fallgraph.svg)](https://npmjs.org/package/fallgraph)
[![License](https://img.shields.io/npm/l/fallgraph.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg)](https://www.typescriptlang.org/)

Visualize value chains from requirements to implementation to user value.

---

## 项目概览

fallgraph 将项目价值链可视化，映射从需求 → 实现 → 用户价值 的完整路径。

**核心价值**：消除项目隐形价值链，让团队看到每一行代码如何推动业务价值。

## 安装

```bash
npm install -g github:zkzWilliamzhou/fallgraph
# 或
npx fallgraph
```

## 使用

### 基础用法

```bash
# 从 JSON 文件生成可视化图
fallgraph -i value-chain.json -o chart.mmd

# 生成 HTML 报告
fallgraph -i data/ -f html -o report.html
```

### 输入格式

```json
{
  "title": "用户认证价值链",
  "nodes": [
    {
      "id": "req-001",
      "type": "requirement",
      "label": "用户需要登录",
      "weight": 0.9,
      "priority": "high"
    }
  ],
  "edges": [
    {
      "id": "edge-001",
      "source": "req-001",
      "target": "impl-001",
      "type": "contributes-to",
      "strength": 0.95
    }
  ]
}
```

## 命令行选项

| 选项 | 缩写 | 说明 |
|------|------|------|
| `--input` | `-i` | 输入文件路径 |
| `--output` | `-o` | 输出文件路径 |
| `--format` | `-f` | 输出格式: mermaid/html |
| `--theme` | `-t` | 主题: light/dark |
| `--help` | `-h` | 显示帮助 |

## API

```typescript
import { FallGraphGenerator, createNode, createEdge } from 'fallgraph';

const generator = new FallGraphGenerator();
generator.setTitle('用户认证功能');

// 添加节点
generator.addNode(createNode('req-001', 'requirement', '用户需要登录', {
  priority: 'high',
  weight: 0.9
}));

generator.addNode(createNode('impl-001', 'implementation', '实现OAuth2登录', {
  priority: 'critical',
  weight: 0.85
}));

generator.addNode(createNode('val-001', 'value', '提高用户留存率15%', {
  priority: 'critical',
  weight: 1.0
}));

// 添加连边
generator.addEdge(createEdge('e-001', 'req-001', 'impl-001', {
  strength: 0.9
}));

generator.addEdge(createEdge('e-002', 'impl-001', 'val-001', {
  strength: 0.8
}));

// 生成 Mermaid 图
const mermaid = generator.generate({ format: 'mermaid' });
```

## 输出格式

### Mermaid 图

```mermaid
graph TB
  title "用户认证价值链"
  subgraph REQUIREMENT["REQUIREMENT"]
    req_001["用户需要登录\n[0.90]"]
  end
  subgraph IMPLEMENTATION["IMPLEMENTATION"]
    impl_001["实现OAuth2登录\n[0.85]"]
  end
  subgraph VALUE["VALUE"]
    val_001["提高留存率15%\n[1.00]"]
  end
  req_001 -->|0.90| impl_001
  impl_001 -->|0.80| val_001
```

## 分析功能

```typescript
const metrics = generator.getMetrics();
console.log(`节点数: ${metrics.nodes}`);
console.log(`连边数: ${metrics.edges}`);
console.log(`密度: ${metrics.density}`);

const analysis = generator.analyze();
console.log(`关键节点: ${analysis.criticalNodes.join(', ')}`);
console.log(`瓶颈: ${analysis.bottlenecks.join(', ')}`);
```

## 许可证

MIT License