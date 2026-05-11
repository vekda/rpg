export type StatBlock = {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  strength: number;
  magic: number;
  defense: number;
  speed: number;
};

export type CombatantSide = 'party' | 'enemy';

export type Combatant = {
  id: string;
  name: string;
  side: CombatantSide;
  stats: StatBlock;
};

export type BattleState = {
  combatants: Combatant[];
  turnQueue: string[];
  activeCombatantId: string;
  round: number;
  status: 'active' | 'victory' | 'defeat';
};

export type BattleAction =
  | { type: 'attack'; actorId: string; targetId: string }
  | { type: 'defend'; actorId: string };

export type BattleEvent =
  | { type: 'log'; message: string }
  | { type: 'damage'; sourceId: string; targetId: string; amount: number }
  | { type: 'defend'; actorId: string }
  | { type: 'defeated'; targetId: string }
  | { type: 'turn'; activeCombatantId: string; round: number }
  | { type: 'battle-ended'; result: 'victory' | 'defeat' };

export type ActionResult = {
  state: BattleState;
  events: BattleEvent[];
};
