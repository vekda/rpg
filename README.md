# Original JRPG Project

浏览器可运行的原创复古 JRPG。项目受经典职业制 JRPG 的高层机制启发，但**不复刻、不复制、不使用**任何 Final Fantasy III / Square Enix 的受版权保护表达。

## 快速启动

```bash
npm install
npm run dev
```

## 常用命令

```bash
npm run test:run
npm run validate:data
npm run check
npm run build
```

## 当前状态

- v0.1：项目骨架、原创性边界、基础战斗逻辑、标题/原型 UI。
- v0.2：Phaser Scene 流程、地图探索原型、玩家移动/碰撞、NPC 调查、地图切换占位、战斗原型入口。
- 长线开发日志见 `logs/devlog/`。
- 当前状态快照见 `docs/status.md`。

## 操作

- Enter / 点击：从标题进入地图。
- 方向键或 WASD：移动。
- E 或空格：调查面对的 NPC / 出口 / 地块。
- B：进入战斗原型。
- 战斗中 A：当前角色普通攻击。
- 战斗中 Esc：返回地图。

## 文档入口

- `docs/vision.md`：项目愿景与版权边界
- `docs/originality-guidelines.md`：原创性规则
- `docs/architecture.md`：架构设计
- `docs/roadmap.md`：路线图
- `docs/agent-workflow.md`：多 Agent 协作规范
- `docs/design/game-design.md`：游戏设计草案
