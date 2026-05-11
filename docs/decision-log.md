# Decision Log

## ADR-0001 使用 TypeScript + Vite + Phaser

日期：2026-05-10

### 背景

需要一个浏览器可运行、便于长期维护和多 Agent 协作的 2D JRPG 技术栈。

### 决策

使用 TypeScript + Vite，后续表现层使用 Phaser。核心领域逻辑保持纯 TypeScript，不依赖 Phaser。

### 影响

- 领域逻辑可快速单元测试。
- 浏览器运行和构建简单。
- Phaser 只负责场景、输入和表现。

## ADR-0002 项目保持原创，不做侵权复刻

日期：2026-05-10

### 决策

项目定位为原创职业制 JRPG，不复制 Final Fantasy III 的素材、音乐、剧情、地图、名称和数值。

### 影响

- 允许研究高层机制。
- 所有内容数据、美术、命名和剧情必须原创。
