# Continuation Handoff

更新时间：2026-05-11

## 项目路径

Windows: `C:\Users\vekda\workspace\rpg`
WSL: `/mnt/c/Users/vekda/workspace/rpg`

## 项目定位

原创浏览器 JRPG，受经典职业制 JRPG / Final Fantasy III 的高层机制启发，但不能复制 FF3 / Square Enix 的任何受版权保护表达。必须遵守：

- 不使用官方素材、音乐、地图、剧情、台词、Logo、角色名、地名、怪物名、数值表。
- 只借鉴抽象机制：职业、回合制、队伍、成长、城镇/野外/地牢循环。
- 所有内容、美术、音乐、剧情、数据都保持原创或使用明确授权素材。

## 当前已落实文件

### 代码

- `src/domain/battle/BattleTypes.ts`
- `src/domain/battle/BattleEngine.ts`
- `src/domain/world/WorldMap.ts`
- `src/main.ts`
- `src/style.css`
- `tools/validate-data.ts`

### 测试

- `tests/unit/battle/battle-engine.test.ts`
- `tests/unit/world/world-map.test.ts`

### 数据

- `src/data/jobs/jobs.json`
- `src/data/skills/skills.json`
- `src/data/enemies/enemies.json`
- `src/data/items/items.json`

### 文档与日志

- `README.md`
- `docs/status.md`
- `docs/vision.md`
- `docs/originality-guidelines.md`
- `docs/architecture.md`
- `docs/roadmap.md`
- `docs/agent-workflow.md`
- `docs/decision-log.md`
- `docs/changelog.md`
- `docs/design/game-design.md`
- `docs/plans/2026-05-10-v0.1.md`
- `docs/continuation-handoff.md`
- `logs/devlog/2026-05-10.md`
- `logs/devlog/2026-05-11.md`

## 已完成能力

- Vite + TypeScript 项目初始化。
- 安装 Phaser、Vitest、Zod、ESLint、Prettier。
- BattleEngine MVP：
  - 创建战斗状态。
  - 根据速度排序回合。
  - 普通攻击。
  - 防御事件。
  - 敌人/玩家胜负判定。
  - 输出战斗事件。
- 数据校验：jobs / skills / enemies / items。
- Phaser Scene 流程：BootScene、PreloadScene、TitleScene、WorldScene、BattleScene。
- 地图探索原型：
  - 晨风村与北丘野道两张原创占位地图。
  - 玩家矩形/占位 sprite 移动。
  - 边界、墙、水、NPC 碰撞。
  - 简单 NPC 交互。
  - 出口地图切换占位。
  - B 键触发战斗原型。
- `npm run check` 与 `npm run build` 已通过。

## 当前验证命令

从项目根目录执行：

```bash
npm run check
npm run build
```

最近一次验证结果：通过（2026-05-11）。

## 当前状态

v0.2 地图探索原型已实现最小可玩版本。下一步进入验证与 v0.3 第一场战斗。

## 下一步建议

1. 运行并修复：
   ```bash
   npm run check
   npm run build
   ```
2. 初始化 Git 仓库并提交当前基线：
   ```bash
   git init
   git add -A
   git commit -m "feat: add world exploration prototype"
   ```
3. 扩展 BattleEngine：
   - 技能。
   - MP 消耗。
   - 治疗。
   - 敌人 AI。
   - 奖励结算。
4. v0.3：从 WorldScene 触发 BattleScene，并在战斗胜负结算后返回地图。
5. 每次继续开发前先读：
   - `docs/status.md`
   - `docs/roadmap.md`
   - `docs/design/game-design.md`
   - 本文件 `docs/continuation-handoff.md`

## 定时任务状态

之前创建过半小时汇报 cron：`4e32df86a6d7`，后来因用户不希望空转汇报，已暂停。只有在进入持续自动开发时再恢复或新建。

## 重要提醒

用户如果重置对话，新的 agent 应先检查这个项目目录和上述文档，不要从零开始，也不要误以为要侵权复刻 FF3。目标是长期迭代原创 JRPG。
