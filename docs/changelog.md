# Changelog

## 0.2.0 - 2026-05-11

### Added

- 增加 Phaser Scene 流程：BootScene、PreloadScene、TitleScene、WorldScene、BattleScene。
- 增加 `src/domain/world/WorldMap.ts`，封装地图、移动、碰撞、调查、地图切换逻辑。
- 增加晨风村与北丘野道两张原创占位地图。
- 增加 NPC 占位对话、出口交互、B 键进入战斗原型。
- 增加 WorldMap 单元测试。

### Changed

- 将 `src/main.ts` 从静态 DOM 原型改为 Phaser 可玩原型入口。
- 精简 `src/style.css`，适配 Phaser canvas。

## 0.1.0 - 2026-05-10

### Added

- 初始化 Vite + TypeScript 项目。
- 增加 Phaser、Vitest、Zod、ESLint、Prettier。
- 增加长期文档体系与日志目录。
- 增加原创性/版权边界说明。
