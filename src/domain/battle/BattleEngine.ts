import type { ActionResult, BattleAction, BattleEvent, BattleState, Combatant } from './BattleTypes';

export function createBattleState(combatants: Combatant[]): BattleState {
  if (combatants.length === 0) {
    throw new Error('Cannot create a battle without combatants.');
  }

  const alive = combatants.filter((combatant) => combatant.stats.hp > 0);
  const turnQueue = sortTurnQueue(alive);
  const status = resolveBattleStatus(combatants);

  return {
    combatants: cloneCombatants(combatants),
    turnQueue,
    activeCombatantId: turnQueue[0] ?? combatants[0].id,
    round: 1,
    status,
  };
}

export function performAction(state: BattleState, action: BattleAction): ActionResult {
  if (state.status !== 'active') {
    return { state, events: [{ type: 'log', message: '战斗已经结束。' }] };
  }

  if (action.actorId !== state.activeCombatantId) {
    throw new Error(`It is not ${action.actorId}'s turn.`);
  }

  const nextState: BattleState = {
    ...state,
    combatants: cloneCombatants(state.combatants),
    turnQueue: [...state.turnQueue],
  };
  const events: BattleEvent[] = [];
  const actor = requireCombatant(nextState, action.actorId);

  if (action.type === 'attack') {
    const target = requireCombatant(nextState, action.targetId);
    const amount = calculateAttackDamage(actor, target);
    target.stats.hp = Math.max(0, target.stats.hp - amount);
    events.push({ type: 'log', message: `${actor.name} 攻击 ${target.name}，造成 ${amount} 点伤害。` });
    events.push({ type: 'damage', sourceId: actor.id, targetId: target.id, amount });
    if (target.stats.hp === 0) {
      events.push({ type: 'defeated', targetId: target.id });
      events.push({ type: 'log', message: `${target.name} 倒下了。` });
    }
  }

  if (action.type === 'defend') {
    events.push({ type: 'defend', actorId: actor.id });
    events.push({ type: 'log', message: `${actor.name} 采取防御姿态。` });
  }

  nextState.status = resolveBattleStatus(nextState.combatants);
  if (nextState.status !== 'active') {
    events.push({ type: 'battle-ended', result: nextState.status });
    return { state: nextState, events };
  }

  advanceTurn(nextState);
  events.push({ type: 'turn', activeCombatantId: nextState.activeCombatantId, round: nextState.round });
  return { state: nextState, events };
}

export function calculateAttackDamage(actor: Combatant, target: Combatant): number {
  const base = actor.stats.strength * 2 - Math.floor(target.stats.defense * 0.75);
  return Math.max(1, base);
}

function advanceTurn(state: BattleState): void {
  const livingIds = new Set(state.combatants.filter((c) => c.stats.hp > 0).map((c) => c.id));
  state.turnQueue = state.turnQueue.filter((id) => livingIds.has(id));
  const currentIndex = state.turnQueue.indexOf(state.activeCombatantId);
  const nextIndex = currentIndex + 1;

  if (nextIndex >= state.turnQueue.length || currentIndex === -1) {
    state.round += 1;
    state.turnQueue = sortTurnQueue(state.combatants.filter((c) => c.stats.hp > 0));
    state.activeCombatantId = state.turnQueue[0];
    return;
  }

  state.activeCombatantId = state.turnQueue[nextIndex];
}

function resolveBattleStatus(combatants: Combatant[]): BattleState['status'] {
  const anyPartyAlive = combatants.some((combatant) => combatant.side === 'party' && combatant.stats.hp > 0);
  const anyEnemyAlive = combatants.some((combatant) => combatant.side === 'enemy' && combatant.stats.hp > 0);

  if (!anyPartyAlive) return 'defeat';
  if (!anyEnemyAlive) return 'victory';
  return 'active';
}

function sortTurnQueue(combatants: Combatant[]): string[] {
  return [...combatants]
    .sort((a, b) => b.stats.speed - a.stats.speed || a.id.localeCompare(b.id))
    .map((combatant) => combatant.id);
}

function requireCombatant(state: BattleState, id: string): Combatant {
  const combatant = state.combatants.find((candidate) => candidate.id === id);
  if (!combatant) throw new Error(`Unknown combatant: ${id}`);
  if (combatant.stats.hp <= 0) throw new Error(`Combatant is defeated: ${id}`);
  return combatant;
}

function cloneCombatants(combatants: Combatant[]): Combatant[] {
  return combatants.map((combatant) => ({
    ...combatant,
    stats: { ...combatant.stats },
  }));
}
