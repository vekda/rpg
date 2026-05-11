export type Direction = 'down' | 'left' | 'right' | 'up';

export type TileKind = 'floor' | 'wall' | 'grass' | 'water' | 'door';

export interface TileDefinition {
  readonly kind: TileKind;
  readonly walkable: boolean;
  readonly label: string;
}

export interface MapNpc {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly dialogue: readonly string[];
}

export interface MapExit {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly targetMapId: string;
  readonly targetX: number;
  readonly targetY: number;
}

export interface PlayerPosition {
  readonly x: number;
  readonly y: number;
  readonly facing: Direction;
}

export interface WorldMapDefinition {
  readonly id: string;
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly rows: readonly string[];
  readonly npcs: readonly MapNpc[];
  readonly exits: readonly MapExit[];
  readonly start: PlayerPosition;
}

export interface WorldState {
  readonly currentMapId: string;
  readonly player: PlayerPosition;
  readonly message: string;
}

export type MoveResult =
  | { readonly moved: true; readonly state: WorldState }
  | { readonly moved: false; readonly state: WorldState; readonly reason: 'blocked' | 'out-of-bounds' };

export const TILE_DEFINITIONS: Record<string, TileDefinition> = {
  '.': { kind: 'floor', walkable: true, label: '石板路' },
  ',': { kind: 'grass', walkable: true, label: '草地' },
  '#': { kind: 'wall', walkable: false, label: '岩墙' },
  '~': { kind: 'water', walkable: false, label: '溪流' },
  D: { kind: 'door', walkable: true, label: '出口' },
};

export const WORLD_MAPS: Record<string, WorldMapDefinition> = {
  dawn_village: {
    id: 'dawn_village',
    name: '晨风村',
    width: 16,
    height: 12,
    rows: [
      '################',
      '#....,,........#',
      '#....,,....N...#',
      '#..####........#',
      '#..............#',
      '#......~~......#',
      '#......~~..##..#',
      '#..............#',
      '#...N..........#',
      '#..........D...#',
      '#..............#',
      '################',
    ],
    npcs: [
      {
        id: 'npc_starseer',
        name: '观星学徒洛珂',
        x: 11,
        y: 2,
        dialogue: ['北方遗迹的星脉炉又亮了。', '如果要出村，先确认队伍状态。'],
      },
      {
        id: 'npc_guard',
        name: '巡守伊诺',
        x: 4,
        y: 8,
        dialogue: ['村外的雾比昨天更低。', '按 E 调查身前的人或出口。'],
      },
    ],
    exits: [
      {
        id: 'exit_field',
        label: '通往北丘野道',
        x: 11,
        y: 9,
        targetMapId: 'north_field',
        targetX: 2,
        targetY: 6,
      },
    ],
    start: { x: 3, y: 5, facing: 'down' },
  },
  north_field: {
    id: 'north_field',
    name: '北丘野道',
    width: 16,
    height: 12,
    rows: [
      '################',
      '#,,,,,,,,,,,,,,#',
      '#,,####,,,,,,,,#',
      '#,,,,,,,,,~~,,,#',
      '#,,,,,,,,,~~,,,#',
      '#,,,,,,N,,,,,,,#',
      '#,D,,,,,,,,,,,,#',
      '#,,,,,,,,,###,,#',
      '#,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,#',
      '################',
    ],
    npcs: [
      {
        id: 'npc_scout',
        name: '野道斥候赛恩',
        x: 7,
        y: 5,
        dialogue: ['再往北就是遗迹外围。', '战斗触发还没接入；现在先验证探索手感。'],
      },
    ],
    exits: [
      {
        id: 'exit_village',
        label: '返回晨风村',
        x: 2,
        y: 6,
        targetMapId: 'dawn_village',
        targetX: 10,
        targetY: 9,
      },
    ],
    start: { x: 2, y: 6, facing: 'right' },
  },
};

const directionDelta: Record<Direction, { x: number; y: number }> = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
};

export function createWorldState(mapId = 'dawn_village'): WorldState {
  const map = getWorldMap(mapId);
  return {
    currentMapId: map.id,
    player: map.start,
    message: `${map.name}：方向键/WASD 移动，E/空格调查，B 进入战斗原型。`,
  };
}

export function getWorldMap(mapId: string): WorldMapDefinition {
  const map = WORLD_MAPS[mapId];
  if (!map) throw new Error(`Unknown world map: ${mapId}`);
  return map;
}

export function getTileSymbol(map: WorldMapDefinition, x: number, y: number): string | undefined {
  return map.rows[y]?.[x];
}

export function getTileDefinition(map: WorldMapDefinition, x: number, y: number): TileDefinition | undefined {
  const symbol = getTileSymbol(map, x, y);
  return symbol ? TILE_DEFINITIONS[symbol] : undefined;
}

export function isInsideMap(map: WorldMapDefinition, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < map.width && y < map.height;
}

export function isWalkable(map: WorldMapDefinition, x: number, y: number): boolean {
  if (!isInsideMap(map, x, y)) return false;
  if (map.npcs.some((npc) => npc.x === x && npc.y === y)) return false;
  return getTileDefinition(map, x, y)?.walkable ?? false;
}

export function getFacingPosition(player: PlayerPosition): { x: number; y: number } {
  const delta = directionDelta[player.facing];
  return { x: player.x + delta.x, y: player.y + delta.y };
}

export function movePlayer(state: WorldState, direction: Direction): MoveResult {
  const map = getWorldMap(state.currentMapId);
  const delta = directionDelta[direction];
  const nextPlayer = { ...state.player, facing: direction };
  const nextX = state.player.x + delta.x;
  const nextY = state.player.y + delta.y;

  if (!isInsideMap(map, nextX, nextY)) {
    return {
      moved: false,
      reason: 'out-of-bounds',
      state: { ...state, player: nextPlayer, message: '那里已经超出当前地图。' },
    };
  }

  if (!isWalkable(map, nextX, nextY)) {
    return {
      moved: false,
      reason: 'blocked',
      state: { ...state, player: nextPlayer, message: '前方被挡住了。' },
    };
  }

  return {
    moved: true,
    state: {
      ...state,
      player: { ...nextPlayer, x: nextX, y: nextY },
      message: `${map.name} (${nextX}, ${nextY})`,
    },
  };
}

export function inspectFacingTile(state: WorldState): WorldState {
  const map = getWorldMap(state.currentMapId);
  const facing = getFacingPosition(state.player);
  const npc = map.npcs.find((candidate) => candidate.x === facing.x && candidate.y === facing.y);
  if (npc) {
    return { ...state, message: `${npc.name}：${npc.dialogue[0]}` };
  }

  const exit = map.exits.find((candidate) => candidate.x === facing.x && candidate.y === facing.y);
  if (exit) {
    return {
      currentMapId: exit.targetMapId,
      player: { x: exit.targetX, y: exit.targetY, facing: state.player.facing },
      message: `${exit.label}。已抵达 ${getWorldMap(exit.targetMapId).name}。`,
    };
  }

  const tile = getTileDefinition(map, facing.x, facing.y);
  return { ...state, message: tile ? `前方是${tile.label}。` : '前方什么也没有。' };
}

export function validateWorldMaps(): void {
  for (const map of Object.values(WORLD_MAPS)) {
    if (map.rows.length !== map.height) throw new Error(`${map.id}: height mismatch`);
    for (const row of map.rows) {
      if (row.length !== map.width) throw new Error(`${map.id}: width mismatch`);
      for (const symbol of row) {
        if (symbol === 'N') continue;
        if (!TILE_DEFINITIONS[symbol]) throw new Error(`${map.id}: unknown tile ${symbol}`);
      }
    }
    for (const npc of map.npcs) {
      if (getTileSymbol(map, npc.x, npc.y) !== 'N') throw new Error(`${map.id}: npc ${npc.id} is not on an N tile`);
    }
    for (const exit of map.exits) {
      if (!isWalkable(map, exit.x, exit.y)) throw new Error(`${map.id}: exit ${exit.id} is not walkable`);
      getWorldMap(exit.targetMapId);
    }
    if (!isWalkable(map, map.start.x, map.start.y)) throw new Error(`${map.id}: start is not walkable`);
  }
}
