# 架构设计

## 技术栈

- TypeScript + Vite
- Phaser：后续地图/战斗表现层
- Vitest：领域逻辑测试
- Zod：数据 schema 校验

## 分层

```txt
src/domain          纯规则：战斗、职业、角色、道具
src/application     用例：开始战斗、结算、存档、地图切换
src/game/scenes     Phaser 场景
src/presentation    UI、动画、输入表现
src/data            JSON 数据
src/infrastructure  存储、资源、调试工具
```

## 核心原则

- 战斗/职业/成长逻辑不依赖 Phaser。
- 数据驱动，职业/技能/敌人/道具都放在 JSON。
- 每个新增机制先有领域测试。
- 表现层只消费领域事件，不直接写复杂公式。

## 战斗事件

战斗引擎每次行动返回事件列表，例如：

```ts
{ type: 'damage', targetId: 'enemy_slime_1', amount: 12 }
{ type: 'log', message: '...' }
{ type: 'defeated', targetId: 'enemy_slime_1' }
```

UI 根据事件播放动画/文本。
