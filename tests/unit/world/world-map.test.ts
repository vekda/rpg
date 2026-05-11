import { describe, expect, it } from 'vitest';
import {
  createWorldState,
  getFacingPosition,
  getWorldMap,
  inspectFacingTile,
  isWalkable,
  movePlayer,
  validateWorldMaps,
} from '../../../src/domain/world/WorldMap';

describe('WorldMap', () => {
  it('defines internally valid maps', () => {
    expect(() => validateWorldMaps()).not.toThrow();
  });

  it('creates the initial village exploration state', () => {
    const state = createWorldState();

    expect(state.currentMapId).toBe('dawn_village');
    expect(state.player).toEqual({ x: 3, y: 5, facing: 'down' });
    expect(getWorldMap(state.currentMapId).name).toBe('晨风村');
  });

  it('moves the player on walkable tiles and updates facing', () => {
    const state = createWorldState();
    const result = movePlayer(state, 'right');

    expect(result.moved).toBe(true);
    expect(result.state.player).toEqual({ x: 4, y: 5, facing: 'right' });
  });

  it('blocks movement into walls and NPCs', () => {
    const wallResult = movePlayer({ ...createWorldState(), player: { x: 1, y: 1, facing: 'left' } }, 'left');
    const npcResult = movePlayer({ ...createWorldState(), player: { x: 11, y: 3, facing: 'up' } }, 'up');

    expect(wallResult.moved).toBe(false);
    expect(wallResult.moved ? undefined : wallResult.reason).toBe('blocked');
    expect(npcResult.moved).toBe(false);
    expect(npcResult.moved ? undefined : npcResult.reason).toBe('blocked');
  });

  it('reports the tile or NPC in front of the player', () => {
    const state = { ...createWorldState(), player: { x: 11, y: 3, facing: 'up' as const } };
    const inspected = inspectFacingTile(state);

    expect(getFacingPosition(state.player)).toEqual({ x: 11, y: 2 });
    expect(inspected.message).toContain('观星学徒洛珂');
  });

  it('switches maps when inspecting an exit', () => {
    const state = { ...createWorldState(), player: { x: 11, y: 10, facing: 'up' as const } };
    const inspected = inspectFacingTile(state);

    expect(inspected.currentMapId).toBe('north_field');
    expect(inspected.player.x).toBe(2);
    expect(inspected.player.y).toBe(6);
    expect(isWalkable(getWorldMap(inspected.currentMapId), inspected.player.x, inspected.player.y)).toBe(true);
  });
});
