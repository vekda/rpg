# 多 Agent 协作规范

## 固定角色

- 架构 Agent：模块边界、重构、架构文档
- 战斗 Agent：BattleEngine、公式、状态、AI
- 职业成长 Agent：职业、成长、技能解锁
- 地图探索 Agent：地图、碰撞、遭遇、NPC 触发
- 剧情事件 Agent：对话、任务、事件脚本
- UI 表现 Agent：菜单、战斗 HUD、动画
- QA Agent：测试、构建、试玩、对比设计目标
- 文档 Agent：roadmap、status、devlog、decision-log

## 任务交接格式

```md
## 任务
## 修改文件
## 验证命令
## 风险
## 后续建议
```

## 文件所有权

避免多个 Agent 同时改同一核心文件。跨模块修改必须在日志说明原因。

## 验收

- 领域逻辑必须有 Vitest。
- 数据变更必须通过 `npm run validate:data`。
- 交付前至少运行 `npm run check` 与 `npm run build`。
