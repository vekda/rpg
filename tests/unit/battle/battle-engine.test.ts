import { describe, expect, it } from 'vitest';
import { calculateAttackDamage, createBattleState, performAction } from '../../../src/domain/battle/BattleEngine';
import type { Combatant } from '../../../src/domain/battle/BattleTypes';

const hero: Combatant = {
  id: 'hero_1',
  name: '旅剑士阿岚',
  side: 'party',
  stats: { hp: 34, maxHp: 34, mp: 6, maxMp: 6, strength: 8, magic: 3, defense: 5, speed: 7 },
};

const guardian: Combatant = {
  id: 'hero_2',
  name: '守卫米拉',
  side: 'party',
  stats: { hp: 42, maxHp: 42, mp: 3, maxMp: 3, strength: 6, magic: 2, defense: 9, speed: 3 },
};

const slime: Combatant = {
  id: 'enemy_1',
  name: '泥团',
  side: 'enemy',
  stats: { hp: 10, maxHp: 10, mp: 0, maxMp: 0, strength: 4, magic: 0, defense: 2, speed: 2 },
};

describe('BattleEngine', () => {
  it('creates an active battle and sorts turns by speed', () => {
    const state = createBattleState([slime, guardian, hero]);

    expect(state.status).toBe('active');
    expect(state.turnQueue).toEqual(['hero_1', 'hero_2', 'enemy_1']);
    expect(state.activeCombatantId).toBe('hero_1');
  });

  it('calculates at least 1 damage', () => {
    const damage = calculateAttackDamage(
      { ...slime, stats: { ...slime.stats, strength: 1 } },
      { ...guardian, stats: { ...guardian.stats, defense: 999 } },
    );

    expect(damage).toBe(1);
  });

  it('performs an attack, emits events, and advances the turn', () => {
    const sturdyEnemy: Combatant = { ...slime, stats: { ...slime.stats, hp: 30, maxHp: 30 } };
    const state = createBattleState([hero, sturdyEnemy]);
    const result = performAction(state, { type: 'attack', actorId: 'hero_1', targetId: 'enemy_1' });

    expect(result.events.some((event) => event.type === 'damage')).toBe(true);
    expect(result.state.combatants.find((combatant) => combatant.id === 'enemy_1')?.stats.hp).toBeLessThan(30);
    expect(result.state.activeCombatantId).toBe('enemy_1');
  });

  it('ends in victory when all enemies are defeated', () => {
    const weakEnemy: Combatant = { ...slime, stats: { ...slime.stats, hp: 1, maxHp: 1 } };
    const state = createBattleState([hero, weakEnemy]);
    const result = performAction(state, { type: 'attack', actorId: 'hero_1', targetId: 'enemy_1' });

    expect(result.state.status).toBe('victory');
    expect(result.events).toContainEqual({ type: 'battle-ended', result: 'victory' });
  });
});
