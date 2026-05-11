import Phaser from 'phaser';
import { createBattleState, performAction } from './domain/battle/BattleEngine';
import type { Combatant } from './domain/battle/BattleTypes';
import {
  createWorldState,
  getTileSymbol,
  getWorldMap,
  inspectFacingTile,
  movePlayer,
  type Direction,
  type WorldState,
} from './domain/world/WorldMap';
import './style.css';

const TILE_SIZE = 32;
const GAME_WIDTH = 720;
const GAME_HEIGHT = 480;

const party: Combatant[] = [
  {
    id: 'hero_1',
    name: '旅剑士阿岚',
    side: 'party',
    stats: { hp: 34, maxHp: 34, mp: 6, maxMp: 6, strength: 8, magic: 3, defense: 5, speed: 7 },
  },
  {
    id: 'hero_2',
    name: '守卫米拉',
    side: 'party',
    stats: { hp: 42, maxHp: 42, mp: 3, maxMp: 3, strength: 6, magic: 2, defense: 9, speed: 3 },
  },
];

const enemies: Combatant[] = [
  {
    id: 'enemy_1',
    name: '泥团',
    side: 'enemy',
    stats: { hp: 10, maxHp: 10, mp: 0, maxMp: 0, strength: 4, magic: 0, defense: 2, speed: 2 },
  },
];

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.scene.start('PreloadScene');
  }
}

class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload(): void {
    this.createTileTextures();
    this.createActorTextures();
  }

  create(): void {
    this.scene.start('TitleScene');
  }

  private createTileTextures(): void {
    const tiles: Array<[string, number, number]> = [
      ['tile-floor', 0x6d5d75, 0x95869f],
      ['tile-grass', 0x3f7d4f, 0x66a05f],
      ['tile-wall', 0x252638, 0x45445a],
      ['tile-water', 0x254f7d, 0x3d8dba],
      ['tile-door', 0xa66a3c, 0xf0b05d],
    ];

    for (const [key, fill, stroke] of tiles) {
      const graphics = this.make.graphics({ x: 0, y: 0 }, false);
      graphics.fillStyle(fill, 1);
      graphics.fillRoundedRect(0, 0, TILE_SIZE, TILE_SIZE, 4);
      graphics.lineStyle(2, stroke, 0.55);
      graphics.strokeRoundedRect(2, 2, TILE_SIZE - 4, TILE_SIZE - 4, 4);
      graphics.generateTexture(key, TILE_SIZE, TILE_SIZE);
      graphics.destroy();
    }
  }

  private createActorTextures(): void {
    const player = this.make.graphics({ x: 0, y: 0 }, false);
    player.fillStyle(0xf4c05f, 1);
    player.fillCircle(16, 12, 9);
    player.fillStyle(0x5b71d9, 1);
    player.fillRoundedRect(8, 20, 16, 10, 4);
    player.generateTexture('actor-player', TILE_SIZE, TILE_SIZE);
    player.destroy();

    const npc = this.make.graphics({ x: 0, y: 0 }, false);
    npc.fillStyle(0x9bd8ff, 1);
    npc.fillCircle(16, 12, 8);
    npc.fillStyle(0x835bd9, 1);
    npc.fillRoundedRect(9, 20, 14, 10, 4);
    npc.generateTexture('actor-npc', TILE_SIZE, TILE_SIZE);
    npc.destroy();
  }
}

class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#090b17');
    this.add.text(48, 58, '星脉纪行', {
      color: '#f7e9cf',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '56px',
      fontStyle: 'bold',
    });
    this.add.text(52, 130, '原创浏览器 JRPG · v0.2 地图探索原型', {
      color: '#f5b85b',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
    });
    this.add.text(52, 196, '方向键/WASD 移动\nE 或空格调查 NPC / 出口\nB 查看战斗原型\nEnter 开始探索', {
      color: '#d7c8b2',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '22px',
      lineSpacing: 12,
    });
    this.add.text(52, 390, '原创性边界：不使用 FF3/Square Enix 的名称、剧情、地图、美术、音乐或数值。', {
      color: '#9fa4c8',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '14px',
    });

    this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('WorldScene'));
    this.input.once('pointerdown', () => this.scene.start('WorldScene'));
  }
}

class WorldScene extends Phaser.Scene {
  private worldState: WorldState = createWorldState();
  private playerSprite?: Phaser.GameObjects.Image;
  private messageText?: Phaser.GameObjects.Text;
  private mapNameText?: Phaser.GameObjects.Text;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: Record<'down' | 'interact' | 'left' | 'openBattle' | 'right' | 'up', Phaser.Input.Keyboard.Key>;

  constructor() {
    super('WorldScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#101423');
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.keys = this.input.keyboard?.addKeys({
      down: Phaser.Input.Keyboard.KeyCodes.S,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      openBattle: Phaser.Input.Keyboard.KeyCodes.B,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
    }) as WorldScene['keys'];

    this.renderMap();
    this.renderHud();
  }

  update(): void {
    if (Phaser.Input.Keyboard.JustDown(this.cursors?.left ?? this.keys!.left) || Phaser.Input.Keyboard.JustDown(this.keys!.left)) {
      this.tryMove('left');
    } else if (
      Phaser.Input.Keyboard.JustDown(this.cursors?.right ?? this.keys!.right) ||
      Phaser.Input.Keyboard.JustDown(this.keys!.right)
    ) {
      this.tryMove('right');
    } else if (Phaser.Input.Keyboard.JustDown(this.cursors?.up ?? this.keys!.up) || Phaser.Input.Keyboard.JustDown(this.keys!.up)) {
      this.tryMove('up');
    } else if (
      Phaser.Input.Keyboard.JustDown(this.cursors?.down ?? this.keys!.down) ||
      Phaser.Input.Keyboard.JustDown(this.keys!.down)
    ) {
      this.tryMove('down');
    }

    const space = this.cursors?.space;
    if (
      Phaser.Input.Keyboard.JustDown(this.keys!.interact) ||
      (space ? Phaser.Input.Keyboard.JustDown(space) : false)
    ) {
      this.worldState = inspectFacingTile(this.worldState);
      this.renderMap();
      this.updateHud();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys!.openBattle)) {
      this.scene.start('BattleScene');
    }
  }

  private tryMove(direction: Direction): void {
    const result = movePlayer(this.worldState, direction);
    this.worldState = result.state;
    this.updatePlayerPosition();
    this.updateHud();
  }

  private renderMap(): void {
    this.children.removeAll();
    const map = getWorldMap(this.worldState.currentMapId);
    const offsetX = 40;
    const offsetY = 54;

    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const symbol = getTileSymbol(map, x, y);
        const texture = symbol === '#' ? 'tile-wall' : symbol === ',' ? 'tile-grass' : symbol === '~' ? 'tile-water' : symbol === 'D' ? 'tile-door' : 'tile-floor';
        this.add.image(offsetX + x * TILE_SIZE, offsetY + y * TILE_SIZE, texture).setOrigin(0);
      }
    }

    for (const npc of map.npcs) {
      this.add.image(offsetX + npc.x * TILE_SIZE, offsetY + npc.y * TILE_SIZE, 'actor-npc').setOrigin(0);
    }

    this.playerSprite = this.add.image(
      offsetX + this.worldState.player.x * TILE_SIZE,
      offsetY + this.worldState.player.y * TILE_SIZE,
      'actor-player',
    );
    this.playerSprite.setOrigin(0);
    this.renderHud();
  }

  private renderHud(): void {
    const map = getWorldMap(this.worldState.currentMapId);
    this.add.rectangle(0, 0, GAME_WIDTH, 42, 0x090b17, 0.88).setOrigin(0);
    this.mapNameText = this.add.text(18, 12, map.name, {
      color: '#f5b85b',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
    });
    this.add.rectangle(16, 438, GAME_WIDTH - 32, 32, 0x11162a, 0.92).setOrigin(0).setStrokeStyle(1, 0xf7e9cf, 0.25);
    this.messageText = this.add.text(28, 446, this.worldState.message, {
      color: '#f7e9cf',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '14px',
    });
  }

  private updatePlayerPosition(): void {
    this.playerSprite?.setPosition(40 + this.worldState.player.x * TILE_SIZE, 54 + this.worldState.player.y * TILE_SIZE);
  }

  private updateHud(): void {
    this.messageText?.setText(this.worldState.message);
    this.mapNameText?.setText(getWorldMap(this.worldState.currentMapId).name);
  }
}

class BattleScene extends Phaser.Scene {
  private battleState = createBattleState([...party, ...enemies]);
  private logText?: Phaser.GameObjects.Text;
  private statusText?: Phaser.GameObjects.Text;

  constructor() {
    super('BattleScene');
  }

  create(): void {
    this.battleState = createBattleState([...party, ...enemies]);
    this.cameras.main.setBackgroundColor('#170d1b');
    this.add.text(40, 36, '战斗原型', {
      color: '#f7e9cf',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
    });
    this.statusText = this.add.text(44, 100, '', {
      color: '#d7c8b2',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '18px',
      lineSpacing: 8,
    });
    this.logText = this.add.text(44, 252, 'A：当前角色攻击  ·  Esc：返回地图', {
      color: '#f5b85b',
      fontFamily: 'Microsoft YaHei, sans-serif',
      fontSize: '16px',
      wordWrap: { width: 620 },
    });
    this.input.keyboard?.on('keydown-A', () => this.attack());
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('WorldScene'));
    this.renderBattle();
  }

  private attack(): void {
    const active = this.battleState.combatants.find((combatant) => combatant.id === this.battleState.activeCombatantId);
    const target = this.battleState.combatants.find((combatant) => combatant.side !== active?.side && combatant.stats.hp > 0);
    if (!active || !target || this.battleState.status !== 'active') return;
    const result = performAction(this.battleState, { type: 'attack', actorId: active.id, targetId: target.id });
    this.battleState = result.state;
    this.logText?.setText(result.events.map((event) => event.type).join(' → '));
    this.renderBattle();
  }

  private renderBattle(): void {
    const active = this.battleState.combatants.find((combatant) => combatant.id === this.battleState.activeCombatantId);
    const lines = this.battleState.combatants.map(
      (combatant) => `${combatant.side === 'party' ? '队伍' : '敌人'} ${combatant.name} HP ${combatant.stats.hp}/${combatant.stats.maxHp}`,
    );
    this.statusText?.setText(`状态：${this.battleState.status} · 回合 ${this.battleState.round} · 行动：${active?.name ?? '无'}\n\n${lines.join('\n')}`);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#090b17',
  pixelArt: true,
  scene: [BootScene, PreloadScene, TitleScene, WorldScene, BattleScene],
});
