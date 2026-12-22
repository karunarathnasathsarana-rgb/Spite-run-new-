import type { LevelDef, LevelPalette, PlatformDef, SpikeDef, TriggerDef } from './types';

export interface GamePointDef {
  id: number; // 1..10
  title: string;
  subtitle: string;
  palette: LevelPalette;
  mapPos: { x: number; y: number };
  levels: LevelDef[]; // Always length 5
}

const WALL_BASE: PlatformDef[] = [
  { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
  { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
  { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },
];

const CHASE_WALL_BASE: PlatformDef[] = [
  { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
  { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },
];

export const POINT_PALETTES: Record<string, LevelPalette> = {
  sand: {
    name: 'Sand',
    bg: '#e6d8be',
    bgPattern: '#dccbb0',
    platform: '#2a241d',
    platformTop: '#3e352b',
    platformCracked: '#4f3f31',
    spike: '#1e1915',
    doorOuter: '#1c1814',
    doorInner: '#c87e42',
    doorGlow: '#f2b86d',
    player: '#171412',
    playerEye: '#f5ebd6',
    dust: '#b8a484',
    hudText: '#1c1814',
    hudSurface: 'rgba(230, 216, 190, 0.78)',
    accent: '#b85c38',
    danger: '#b42318',
  },
  clay: {
    name: 'Clay',
    bg: '#dfc1b0',
    bgPattern: '#d4b29f',
    platform: '#2c1f1c',
    platformTop: '#44302b',
    platformCracked: '#5a3931',
    spike: '#1f1513',
    doorOuter: '#1d1412',
    doorInner: '#d89b56',
    doorGlow: '#f7c981',
    player: '#181110',
    playerEye: '#f7e6dc',
    dust: '#b69280',
    hudText: '#1f1411',
    hudSurface: 'rgba(223, 193, 176, 0.78)',
    accent: '#8f3f2c',
    danger: '#a61c1c',
  },
  slate: {
    name: 'Slate',
    bg: '#c7d0d6',
    bgPattern: '#bac4cb',
    platform: '#1f262b',
    platformTop: '#313c44',
    platformCracked: '#414f59',
    spike: '#151a1f',
    doorOuter: '#161b20',
    doorInner: '#d38a4b',
    doorGlow: '#f2b574',
    player: '#121619',
    playerEye: '#e5edf2',
    dust: '#94a2ac',
    hudText: '#151b20',
    hudSurface: 'rgba(199, 208, 214, 0.8)',
    accent: '#2e5c7a',
    danger: '#b42318',
  },
  rose: {
    name: 'Rose',
    bg: '#ddc5c8',
    bgPattern: '#d2b7ba',
    platform: '#2b2022',
    platformTop: '#423236',
    platformCracked: '#573f44',
    spike: '#1e1517',
    doorOuter: '#1d1416',
    doorInner: '#cf8f57',
    doorGlow: '#f0bd86',
    player: '#171012',
    playerEye: '#f7e9eb',
    dust: '#b09498',
    hudText: '#1f1517',
    hudSurface: 'rgba(221, 197, 200, 0.8)',
    accent: '#8a3d52',
    danger: '#a91d2f',
  },
  sage: {
    name: 'Sage',
    bg: '#c9d1c2',
    bgPattern: '#bcc6b4',
    platform: '#222720',
    platformTop: '#343c31',
    platformCracked: '#444e40',
    spike: '#181c16',
    doorOuter: '#181c16',
    doorInner: '#c89246',
    doorGlow: '#efbd6f',
    player: '#141813',
    playerEye: '#e8eee3',
    dust: '#9aa492',
    hudText: '#161c15',
    hudSurface: 'rgba(201, 209, 194, 0.8)',
    accent: '#4a6b48',
    danger: '#b42318',
  },
  ash: {
    name: 'Ash',
    bg: '#d3cfc8',
    bgPattern: '#c5c0b8',
    platform: '#1d1b19',
    platformTop: '#302c28',
    platformCracked: '#423b35',
    spike: '#12100e',
    doorOuter: '#12100e',
    doorInner: '#d27c3a',
    doorGlow: '#f5af6c',
    player: '#0f0e0d',
    playerEye: '#f2ede6',
    dust: '#9c968d',
    hudText: '#161412',
    hudSurface: 'rgba(211, 207, 200, 0.82)',
    accent: '#8c4420',
    danger: '#b42318',
  },
  ochre: {
    name: 'Ochre',
    bg: '#dfcf9f',
    bgPattern: '#d4c28e',
    platform: '#2a2417',
    platformTop: '#403723',
    platformCracked: '#54472c',
    spike: '#1d190f',
    doorOuter: '#1d190f',
    doorInner: '#b95a38',
    doorGlow: '#e88b5a',
    player: '#16130c',
    playerEye: '#f5ecd2',
    dust: '#b2a173',
    hudText: '#1c180e',
    hudSurface: 'rgba(223, 207, 159, 0.82)',
    accent: '#8a4c1e',
    danger: '#a8201a',
  },
  plum: {
    name: 'Dusk',
    bg: '#cfc4d4',
    bgPattern: '#c2b6c8',
    platform: '#241e29',
    platformTop: '#382f40',
    platformCracked: '#493c54',
    spike: '#19141d',
    doorOuter: '#19141d',
    doorInner: '#d89a56',
    doorGlow: '#f6c788',
    player: '#141017',
    playerEye: '#ede6f2',
    dust: '#9c90a3',
    hudText: '#1a141f',
    hudSurface: 'rgba(207, 196, 212, 0.8)',
    accent: '#5f4378',
    danger: '#b42318',
  },
  stone: {
    name: 'Stone',
    bg: '#c8cac3',
    bgPattern: '#b9bcb3',
    platform: '#222421',
    platformTop: '#363934',
    platformCracked: '#464a44',
    spike: '#161715',
    doorOuter: '#161715',
    doorInner: '#c88844',
    doorGlow: '#f0b86e',
    player: '#141513',
    playerEye: '#eceee9',
    dust: '#949790',
    hudText: '#181a17',
    hudSurface: 'rgba(200, 202, 195, 0.82)',
    accent: '#4a5547',
    danger: '#b42318',
  },
  amber: {
    name: 'Ember',
    bg: '#d9c6a9',
    bgPattern: '#ccb696',
    platform: '#1b1612',
    platformTop: '#2e261f',
    platformCracked: '#40342b',
    spike: '#120e0b',
    doorOuter: '#120e0b',
    doorInner: '#cf7430',
    doorGlow: '#f5b064',
    player: '#110e0c',
    playerEye: '#f5ead8',
    dust: '#a69173',
    hudText: '#19140f',
    hudSurface: 'rgba(217, 198, 169, 0.82)',
    accent: '#9f3e19',
    danger: '#a61c1c',
  },
};

function makeRoom(
  id: number,
  title: string,
  subtitle: string,
  palette: LevelPalette,
  platforms: PlatformDef[],
  spikes: SpikeDef[],
  triggers: TriggerDef[],
  options?: { spawn?: { x: number; y: number }; door?: { x: number; y: number }; useChaseWalls?: boolean }
): LevelDef {
  return {
    id,
    title,
    subtitle,
    palette,
    spawn: options?.spawn ?? { x: 80, y: 386 },
    door: { x: options?.door?.x ?? 852, y: options?.door?.y ?? 344, w: 48, h: 76 },
    platforms: [...(options?.useChaseWalls ? CHASE_WALL_BASE : WALL_BASE), ...platforms],
    spikes,
    triggers,
  };
}

export const WORLD_POINTS: GamePointDef[] = [
  // ==========================================================================
  // POINT 1: Broken Floors (Collapsible slabs & vanishing edges)
  // ==========================================================================
  {
    id: 1,
    title: 'Broken Floors',
    subtitle: 'Watch the ground',
    palette: POINT_PALETTES.sand,
    mapPos: { x: 76, y: 266 },
    levels: [
      makeRoom(
        1,
        'Broken Floors',
        'First drop',
        POINT_PALETTES.sand,
        [
          { id: 'f1', x: 32, y: 420, w: 280, h: 120, kind: 'solid' },
          { id: 'f2', x: 312, y: 420, w: 72, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1500 },
          { id: 'f3', x: 438, y: 420, w: 490, h: 120, kind: 'solid' },
        ],
        [],
        []
      ),
      makeRoom(
        2,
        'Broken Floors',
        'Double drop',
        POINT_PALETTES.sand,
        [
          { id: 'f1', x: 32, y: 420, w: 200, h: 120, kind: 'solid' },
          { id: 'f2', x: 232, y: 420, w: 76, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1500 },
          { id: 'f3', x: 364, y: 420, w: 184, h: 120, kind: 'solid' },
          { id: 'f4', x: 548, y: 420, w: 76, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1500 },
          { id: 'f5', x: 682, y: 420, w: 246, h: 120, kind: 'solid' },
        ],
        [],
        []
      ),
      makeRoom(
        3,
        'Broken Floors',
        'Vanishing mat',
        POINT_PALETTES.sand,
        [
          { id: 'f1', x: 32, y: 420, w: 696, h: 120, kind: 'solid' },
          { id: 'f2', x: 728, y: 420, w: 76, h: 120, kind: 'vanishing', vanishDelay: 0.16 },
          { id: 'f3', x: 804, y: 420, w: 124, h: 120, kind: 'solid' },
        ],
        [],
        [
          {
            id: 't1',
            x: 690,
            y: 120,
            w: 42,
            h: 300,
            action: { type: 'vanishPlatform', platformId: 'f2', delay: 0.16, sound: 'click' },
          },
        ]
      ),
      makeRoom(
        4,
        'Broken Floors',
        'Drop and fade',
        POINT_PALETTES.sand,
        [
          { id: 'f1', x: 32, y: 420, w: 210, h: 120, kind: 'solid' },
          { id: 'f2', x: 242, y: 420, w: 80, h: 120, kind: 'falling', fallDelay: 0.16, fallGravity: 1550 },
          { id: 'f3', x: 378, y: 420, w: 320, h: 120, kind: 'solid' },
          { id: 'f4', x: 698, y: 420, w: 76, h: 120, kind: 'vanishing', vanishDelay: 0.16 },
          { id: 'f5', x: 774, y: 420, w: 154, h: 120, kind: 'solid' },
        ],
        [],
        [
          {
            id: 't1',
            x: 204,
            y: 120,
            w: 42,
            h: 300,
            action: { type: 'activatePlatform', platformId: 'f2', sound: 'whoosh' },
          },
          {
            id: 't2',
            x: 662,
            y: 120,
            w: 42,
            h: 300,
            action: { type: 'vanishPlatform', platformId: 'f4', delay: 0.16, sound: 'click' },
          },
        ]
      ),
      makeRoom(
        5,
        'Broken Floors',
        'Three cracks',
        POINT_PALETTES.sand,
        [
          { id: 'f1', x: 32, y: 420, w: 148, h: 120, kind: 'solid' },
          { id: 'f2', x: 230, y: 412, w: 110, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.28, fallGravity: 1450 },
          { id: 'f3', x: 400, y: 396, w: 118, h: 26, kind: 'vanishing', stepTriggered: true, vanishDelay: 0.28 },
          { id: 'f4', x: 580, y: 412, w: 110, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.26, fallGravity: 1450 },
          { id: 'f5', x: 752, y: 420, w: 176, h: 120, kind: 'solid' },
        ],
        [],
        [],
        { spawn: { x: 80, y: 386 } }
      ),
    ],
  },

  // ==========================================================================
  // POINT 2: Hidden Spikes (Popup traps concealed in flat floors)
  // ==========================================================================
  {
    id: 2,
    title: 'Hidden Spikes',
    subtitle: 'Look closer',
    palette: POINT_PALETTES.clay,
    mapPos: { x: 152, y: 170 },
    levels: [
      makeRoom(
        1,
        'Hidden Spikes',
        'Single tooth',
        POINT_PALETTES.clay,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [{ id: 's1', x: 430, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 }],
        [{ id: 't1', x: 356, y: 120, w: 40, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } }]
      ),
      makeRoom(
        2,
        'Hidden Spikes',
        'Twin bite',
        POINT_PALETTES.clay,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [
          { id: 's1', x: 290, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
          { id: 's2', x: 600, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 214, y: 120, w: 40, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 't2', x: 526, y: 120, w: 40, h: 300, action: { type: 'extendSpike', spikeId: 's2', sound: 'spike' } },
        ]
      ),
      makeRoom(
        3,
        'Hidden Spikes',
        'Step trap',
        POINT_PALETTES.clay,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'p1', x: 392, y: 358, w: 180, h: 62, kind: 'solid' },
        ],
        [
          { id: 's1', x: 462, y: 358, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
          { id: 's2', x: 740, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 394, y: 120, w: 36, h: 250, delay: 0.06, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 't2', x: 666, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's2', sound: 'spike' } },
        ]
      ),
      makeRoom(
        4,
        'Hidden Spikes',
        'Twin steps',
        POINT_PALETTES.clay,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'p1', x: 250, y: 362, w: 140, h: 58, kind: 'solid' },
          { id: 'p2', x: 540, y: 362, w: 140, h: 58, kind: 'solid' },
        ],
        [
          { id: 's1', x: 446, y: 420, w: 38, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
          { id: 's2', x: 590, y: 362, w: 38, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 368, y: 120, w: 38, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 't2', x: 536, y: 120, w: 38, h: 250, action: { type: 'extendSpike', spikeId: 's2', sound: 'spike' } },
        ]
      ),
      makeRoom(
        5,
        'Hidden Spikes',
        'Doorstep',
        POINT_PALETTES.clay,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [
          { id: 's1', x: 258, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 24 },
          { id: 's2', x: 500, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 24 },
          { id: 's3', x: 742, y: 420, w: 42, h: 24, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 184, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 't2', x: 426, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's2', sound: 'spike' } },
          { id: 't3', x: 668, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's3', sound: 'spike' } },
        ]
      ),
    ],
  },

  // ==========================================================================
  // POINT 3: Heavy Sky (Falling ceiling crushers that become climbable stairs)
  // ==========================================================================
  {
    id: 3,
    title: 'Heavy Sky',
    subtitle: 'Mind your head',
    palette: POINT_PALETTES.slate,
    mapPos: { x: 230, y: 274 },
    levels: [
      makeRoom(
        1,
        'Heavy Sky',
        'First drop',
        POINT_PALETTES.slate,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 410, y: 48, w: 120, h: 64, kind: 'crusher', moveTo: { x: 410, y: 356 }, moveSpeed: 480, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [{ id: 't1', x: 326, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } }]
      ),
      makeRoom(
        2,
        'Heavy Sky',
        'Two slabs',
        POINT_PALETTES.slate,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 280, y: 48, w: 112, h: 64, kind: 'crusher', moveTo: { x: 280, y: 356 }, moveSpeed: 490, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'c2', x: 560, y: 48, w: 112, h: 64, kind: 'crusher', moveTo: { x: 560, y: 356 }, moveSpeed: 500, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [
          { id: 't1', x: 202, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
          { id: 't2', x: 482, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c2', sound: 'whoosh' } },
        ]
      ),
      makeRoom(
        3,
        'Heavy Sky',
        'Three blocks',
        POINT_PALETTES.slate,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 240, y: 48, w: 100, h: 66, kind: 'crusher', moveTo: { x: 240, y: 354 }, moveSpeed: 500, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'c2', x: 454, y: 48, w: 104, h: 66, kind: 'crusher', moveTo: { x: 454, y: 354 }, moveSpeed: 520, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'c3', x: 678, y: 48, w: 100, h: 66, kind: 'crusher', moveTo: { x: 678, y: 354 }, moveSpeed: 520, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [
          { id: 't1', x: 162, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
          { id: 't2', x: 380, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c2', sound: 'whoosh' } },
          { id: 't3', x: 604, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c3', sound: 'whoosh' } },
        ]
      ),
      makeRoom(
        4,
        'Heavy Sky',
        'Double beat',
        POINT_PALETTES.slate,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 320, y: 48, w: 108, h: 68, kind: 'crusher', moveTo: { x: 320, y: 352 }, moveSpeed: 520, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'c2', x: 492, y: 48, w: 108, h: 68, kind: 'crusher', moveTo: { x: 492, y: 352 }, moveSpeed: 400, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [
          {
            id: 't1',
            x: 244,
            y: 120,
            w: 44,
            h: 300,
            action: {
              type: 'group',
              actions: [
                { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' },
                { type: 'activatePlatform', platformId: 'c2', sound: 'whoosh' },
              ],
            },
          },
        ]
      ),
      makeRoom(
        5,
        'Heavy Sky',
        'Built stair',
        POINT_PALETTES.slate,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 520, y: 48, w: 112, h: 66, kind: 'crusher', moveTo: { x: 520, y: 354 }, moveSpeed: 440, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'high', x: 696, y: 288, w: 232, h: 28, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 440, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } }],
        { door: { x: 838, y: 212 } }
      ),
    ],
  },

  // ==========================================================================
  // POINT 4: Shy Doors (Moving goal doors that shift out of reach)
  // ==========================================================================
  {
    id: 4,
    title: 'Shy Doors',
    subtitle: 'Catch the exit',
    palette: POINT_PALETTES.rose,
    mapPos: { x: 304, y: 146 },
    levels: [
      makeRoom(
        1,
        'Shy Doors',
        'Quick scoot',
        POINT_PALETTES.rose,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [],
        [{ id: 't1', x: 650, y: 220, w: 44, h: 200, action: { type: 'moveDoor', x: 850, y: 344, speed: 680, sound: 'slide' } }],
        { door: { x: 720, y: 344 } }
      ),
      makeRoom(
        2,
        'Shy Doors',
        'Turn around',
        POINT_PALETTES.rose,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'mid', x: 330, y: 350, w: 190, h: 28, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 690, y: 220, w: 44, h: 200, action: { type: 'moveDoor', x: 400, y: 274, speed: 740, sound: 'slide' } }],
        { door: { x: 834, y: 344 } }
      ),
      makeRoom(
        3,
        'Shy Doors',
        'Upper shelf',
        POINT_PALETTES.rose,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'step', x: 560, y: 356, w: 120, h: 26, kind: 'solid', startHidden: true },
          { id: 'top', x: 742, y: 294, w: 186, h: 28, kind: 'solid' },
        ],
        [],
        [
          {
            id: 't1',
            x: 688,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 822, y: 218, speed: 740, sound: 'slide' },
                { type: 'revealPlatform', platformId: 'step', sound: 'click' },
              ],
            },
          },
        ],
        { door: { x: 826, y: 344 } }
      ),
      makeRoom(
        4,
        'Shy Doors',
        'Double flee',
        POINT_PALETTES.rose,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'mid', x: 264, y: 352, w: 196, h: 28, kind: 'solid' },
          { id: 'br', x: 536, y: 326, w: 132, h: 26, kind: 'solid', startHidden: true },
          { id: 'top', x: 746, y: 288, w: 182, h: 28, kind: 'solid' },
        ],
        [{ id: 's1', x: 816, y: 420, w: 46, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 }],
        [
          {
            id: 't1',
            x: 696,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 336, y: 276, speed: 760, sound: 'slide' },
                { type: 'extendSpike', spikeId: 's1', sound: 'spike' },
              ],
            },
          },
          {
            id: 't2',
            x: 374,
            y: 230,
            w: 44,
            h: 122,
            requireTriggerId: 't1',
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 824, y: 212, speed: 780, sound: 'slide' },
                { type: 'revealPlatform', platformId: 'br', sound: 'click' },
              ],
            },
          },
        ],
        { door: { x: 834, y: 344 } }
      ),
      makeRoom(
        5,
        'Shy Doors',
        'High balcony',
        POINT_PALETTES.rose,
        [
          { id: 'fl', x: 32, y: 420, w: 660, h: 120, kind: 'solid' },
          { id: 'trap', x: 692, y: 420, w: 80, h: 120, kind: 'falling', fallDelay: 0.18, fallGravity: 1500 },
          { id: 'fr', x: 772, y: 420, w: 156, h: 120, kind: 'solid' },
          { id: 's1', x: 486, y: 356, w: 132, h: 26, kind: 'solid', startHidden: true },
          { id: 'bal', x: 702, y: 294, w: 226, h: 28, kind: 'solid' },
        ],
        [],
        [
          {
            id: 't1',
            x: 642,
            y: 300,
            w: 44,
            h: 120,
            action: {
              type: 'group',
              actions: [
                { type: 'activatePlatform', platformId: 'trap', sound: 'whoosh' },
                { type: 'moveDoor', x: 816, y: 218, speed: 740, sound: 'slide' },
                { type: 'revealPlatform', platformId: 's1', sound: 'click' },
              ],
            },
          },
        ],
        { door: { x: 834, y: 344 } }
      ),
    ],
  },

  // ==========================================================================
  // POINT 5: Moving Ground (Sliding stones & shifting platforms)
  // ==========================================================================
  {
    id: 5,
    title: 'Moving Ground',
    subtitle: 'Expect a shift',
    palette: POINT_PALETTES.sage,
    mapPos: { x: 382, y: 244 },
    levels: [
      makeRoom(
        1,
        'Moving Ground',
        'Side step',
        POINT_PALETTES.sage,
        [
          { id: 'f1', x: 32, y: 420, w: 240, h: 120, kind: 'solid' },
          { id: 'm1', x: 336, y: 404, w: 164, h: 28, kind: 'moving', moveTo: { x: 384, y: 404 }, moveSpeed: 300 },
          { id: 'f2', x: 604, y: 420, w: 324, h: 120, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 256, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } }]
      ),
      makeRoom(
        2,
        'Moving Ground',
        'Lift off',
        POINT_PALETTES.sage,
        [
          { id: 'f1', x: 32, y: 420, w: 260, h: 120, kind: 'solid' },
          { id: 'm1', x: 364, y: 400, w: 156, h: 28, kind: 'moving', moveTo: { x: 364, y: 332 }, moveSpeed: 280 },
          { id: 'f2', x: 590, y: 300, w: 338, h: 240, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 328, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } }],
        { door: { x: 842, y: 224 } }
      ),
      makeRoom(
        3,
        'Moving Ground',
        'Twin stones',
        POINT_PALETTES.sage,
        [
          { id: 'f1', x: 32, y: 420, w: 180, h: 120, kind: 'solid' },
          { id: 'm1', x: 274, y: 400, w: 128, h: 26, kind: 'moving', moveTo: { x: 310, y: 400 }, moveSpeed: 300 },
          { id: 'm2', x: 496, y: 382, w: 128, h: 26, kind: 'moving', moveTo: { x: 530, y: 356 }, moveSpeed: 300 },
          { id: 'f2', x: 716, y: 390, w: 212, h: 150, kind: 'solid' },
        ],
        [],
        [
          { id: 't1', x: 204, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } },
          { id: 't2', x: 404, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm2', sound: 'slide' } },
        ],
        { door: { x: 842, y: 314 } }
      ),
      makeRoom(
        4,
        'Moving Ground',
        'Drop behind',
        POINT_PALETTES.sage,
        [
          { id: 'f1', x: 32, y: 420, w: 196, h: 120, kind: 'solid' },
          { id: 'fall', x: 228, y: 420, w: 80, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.26, fallGravity: 1450 },
          { id: 'm1', x: 386, y: 392, w: 140, h: 26, kind: 'moving', moveTo: { x: 432, y: 392 }, moveSpeed: 300 },
          { id: 'f2', x: 646, y: 420, w: 282, h: 120, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 310, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } }]
      ),
      makeRoom(
        5,
        'Moving Ground',
        'Cascade',
        POINT_PALETTES.sage,
        [
          { id: 'f1', x: 32, y: 420, w: 146, h: 120, kind: 'solid' },
          { id: 'm1', x: 228, y: 400, w: 118, h: 26, kind: 'moving', moveTo: { x: 256, y: 378 }, moveSpeed: 300 },
          { id: 'm2', x: 418, y: 378, w: 118, h: 26, kind: 'moving', moveTo: { x: 446, y: 348 }, moveSpeed: 300 },
          { id: 'm3', x: 608, y: 356, w: 118, h: 26, kind: 'moving', moveTo: { x: 632, y: 326 }, moveSpeed: 300 },
          { id: 'f2', x: 786, y: 326, w: 142, h: 214, kind: 'solid' },
        ],
        [],
        [
          { id: 't1', x: 162, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } },
          { id: 't2', x: 334, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm2', sound: 'slide' } },
          { id: 't3', x: 526, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm3', sound: 'slide' } },
        ],
        { door: { x: 846, y: 250 } }
      ),
    ],
  },

  // ==========================================================================
  // POINT 6: Closing In (Gentle chasing wall momentum)
  // ==========================================================================
  {
    id: 6,
    title: 'Closing In',
    subtitle: 'Keep running',
    palette: POINT_PALETTES.ash,
    mapPos: { x: 458, y: 126 },
    levels: [
      makeRoom(
        1,
        'Closing In',
        'Push forward',
        POINT_PALETTES.ash,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 580, y: 48 }, moveSpeed: 102, shakeOnStop: true },
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
        ],
        [{ id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' }],
        [{ id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } }],
        { spawn: { x: 112, y: 386 }, useChaseWalls: true }
      ),
      makeRoom(
        2,
        'Closing In',
        'Small gap',
        POINT_PALETTES.ash,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 580, y: 48 }, moveSpeed: 106, shakeOnStop: true },
          { id: 'f1', x: 32, y: 420, w: 360, h: 120, kind: 'solid' },
          { id: 'f2', x: 472, y: 420, w: 456, h: 120, kind: 'solid' },
        ],
        [{ id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' }],
        [{ id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } }],
        { spawn: { x: 112, y: 386 }, useChaseWalls: true }
      ),
      makeRoom(
        3,
        'Closing In',
        'False pad',
        POINT_PALETTES.ash,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 580, y: 48 }, moveSpeed: 108, shakeOnStop: true },
          { id: 'f1', x: 32, y: 420, w: 280, h: 120, kind: 'solid' },
          { id: 'fp', x: 312, y: 420, w: 74, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1450 },
          { id: 'f2', x: 446, y: 420, w: 482, h: 120, kind: 'solid' },
        ],
        [{ id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' }],
        [{ id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } }],
        { spawn: { x: 112, y: 386 }, useChaseWalls: true }
      ),
      makeRoom(
        4,
        'Closing In',
        'Hop the spike',
        POINT_PALETTES.ash,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 580, y: 48 }, moveSpeed: 110, shakeOnStop: true },
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
        ],
        [
          { id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' },
          { id: 's1', x: 540, y: 420, w: 38, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } },
          { id: 't2', x: 454, y: 120, w: 40, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
        ],
        { spawn: { x: 112, y: 386 }, useChaseWalls: true }
      ),
      makeRoom(
        5,
        'Closing In',
        'Escape climb',
        POINT_PALETTES.ash,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 500, y: 48 }, moveSpeed: 106, shakeOnStop: true },
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 544, y: 48, w: 104, h: 64, kind: 'crusher', moveTo: { x: 544, y: 356 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'top', x: 700, y: 292, w: 228, h: 28, kind: 'solid' },
        ],
        [{ id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' }],
        [
          { id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } },
          { id: 't2', x: 462, y: 120, w: 44, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
        ],
        { spawn: { x: 112, y: 386 }, door: { x: 840, y: 216 }, useChaseWalls: true }
      ),
    ],
  },

  // ==========================================================================
  // POINT 7: Mirror World (Unmarked reverse-controls surprises)
  // ==========================================================================
  {
    id: 7,
    title: 'Mirror World',
    subtitle: 'Flip instinct',
    palette: POINT_PALETTES.ochre,
    mapPos: { x: 536, y: 256 },
    levels: [
      makeRoom(
        1,
        'Mirror World',
        'Quick flip',
        POINT_PALETTES.ochre,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [],
        [{ id: 'tr', x: 380, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } }]
      ),
      makeRoom(
        2,
        'Mirror World',
        'Mirrored gap',
        POINT_PALETTES.ochre,
        [
          { id: 'f1', x: 32, y: 420, w: 400, h: 120, kind: 'solid' },
          { id: 'f2', x: 496, y: 420, w: 432, h: 120, kind: 'solid' },
        ],
        [],
        [{ id: 'tr', x: 250, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } }]
      ),
      makeRoom(
        3,
        'Mirror World',
        'Small hop',
        POINT_PALETTES.ochre,
        [{ id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' }],
        [{ id: 's1', x: 560, y: 420, w: 34, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 }],
        [
          { id: 'tr', x: 250, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } },
          { id: 't1', x: 490, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
        ]
      ),
      makeRoom(
        4,
        'Mirror World',
        'Switch back',
        POINT_PALETTES.ochre,
        [
          { id: 'f1', x: 32, y: 420, w: 340, h: 120, kind: 'solid' },
          { id: 'f2', x: 436, y: 420, w: 210, h: 120, kind: 'solid' },
          { id: 'f3', x: 710, y: 420, w: 218, h: 120, kind: 'solid' },
        ],
        [],
        [
          { id: 'tr1', x: 240, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } },
          { id: 'tr2', x: 646, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: false, sound: 'flip' } },
        ]
      ),
      makeRoom(
        5,
        'Mirror World',
        'Back and forth',
        POINT_PALETTES.ochre,
        [
          { id: 'f1', x: 32, y: 420, w: 290, h: 120, kind: 'solid' },
          { id: 'f2', x: 386, y: 420, w: 230, h: 120, kind: 'solid' },
          { id: 'f3', x: 680, y: 420, w: 248, h: 120, kind: 'solid' },
        ],
        [{ id: 's1', x: 492, y: 420, w: 32, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 }],
        [
          { id: 'tr1', x: 210, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } },
          { id: 't1', x: 422, y: 120, w: 36, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 'tr2', x: 684, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: false, sound: 'flip' } },
        ]
      ),
    ],
  },

  // ==========================================================================
  // POINT 8: False Bridge (Falling stones + inward spikes + slides)
  // ==========================================================================
  {
    id: 8,
    title: 'False Bridge',
    subtitle: 'Nothing holds',
    palette: POINT_PALETTES.plum,
    mapPos: { x: 612, y: 132 },
    levels: [
      makeRoom(
        1,
        'False Bridge',
        'Weak stone',
        POINT_PALETTES.plum,
        [
          { id: 'f1', x: 32, y: 396, w: 180, h: 144, kind: 'solid' },
          { id: 's1', x: 274, y: 386, w: 132, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.34, fallGravity: 1380 },
          { id: 's2', x: 480, y: 386, w: 140, h: 26, kind: 'solid' },
          { id: 'f2', x: 694, y: 396, w: 234, h: 144, kind: 'solid' },
        ],
        [],
        [],
        { spawn: { x: 80, y: 362 }, door: { x: 844, y: 320 } }
      ),
      makeRoom(
        2,
        'False Bridge',
        'Step spike',
        POINT_PALETTES.plum,
        [
          { id: 'f1', x: 32, y: 396, w: 170, h: 144, kind: 'solid' },
          { id: 's1', x: 260, y: 386, w: 128, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.34, fallGravity: 1380 },
          { id: 's2', x: 454, y: 368, w: 162, h: 26, kind: 'solid' },
          { id: 'f2', x: 690, y: 396, w: 238, h: 144, kind: 'solid' },
        ],
        [{ id: 'sp', x: 520, y: 368, w: 32, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 }],
        [{ id: 't1', x: 400, y: 100, w: 40, h: 320, action: { type: 'extendSpike', spikeId: 'sp', sound: 'spike' } }],
        { spawn: { x: 80, y: 362 }, door: { x: 844, y: 320 } }
      ),
      makeRoom(
        3,
        'False Bridge',
        'Shifting span',
        POINT_PALETTES.plum,
        [
          { id: 'f1', x: 32, y: 396, w: 162, h: 144, kind: 'solid' },
          { id: 's1', x: 248, y: 384, w: 128, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.32, fallGravity: 1380 },
          { id: 's2', x: 446, y: 374, w: 136, h: 26, kind: 'moving', moveTo: { x: 484, y: 374 }, moveSpeed: 280 },
          { id: 'f2', x: 696, y: 372, w: 232, h: 168, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 372, y: 100, w: 42, h: 320, action: { type: 'activatePlatform', platformId: 's2', sound: 'slide' } }],
        { spawn: { x: 80, y: 362 }, door: { x: 844, y: 296 } }
      ),
      makeRoom(
        4,
        'False Bridge',
        'End block',
        POINT_PALETTES.plum,
        [
          { id: 'f1', x: 32, y: 396, w: 162, h: 144, kind: 'solid' },
          { id: 's1', x: 246, y: 384, w: 132, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.34, fallGravity: 1360 },
          { id: 's2', x: 452, y: 374, w: 146, h: 26, kind: 'solid' },
          { id: 'f2', x: 690, y: 366, w: 238, h: 174, kind: 'solid' },
          { id: 'c1', x: 702, y: 48, w: 62, h: 52, kind: 'crusher', moveTo: { x: 702, y: 314 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [{ id: 't1', x: 580, y: 100, w: 42, h: 320, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } }],
        { spawn: { x: 80, y: 362 }, door: { x: 846, y: 290 } }
      ),
      makeRoom(
        5,
        'False Bridge',
        'Full bridge',
        POINT_PALETTES.plum,
        [
          { id: 'f1', x: 32, y: 390, w: 146, h: 150, kind: 'solid' },
          { id: 's1', x: 222, y: 382, w: 128, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.36, fallGravity: 1350 },
          { id: 's2', x: 396, y: 360, w: 148, h: 26, kind: 'solid' },
          { id: 's3', x: 586, y: 370, w: 128, h: 26, kind: 'moving', moveTo: { x: 614, y: 370 }, moveSpeed: 280 },
          { id: 'end', x: 786, y: 360, w: 142, h: 180, kind: 'solid' },
          { id: 'c1', x: 786, y: 48, w: 58, h: 48, kind: 'crusher', moveTo: { x: 786, y: 312 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [{ id: 'sp', x: 446, y: 360, w: 30, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 }],
        [
          { id: 't1', x: 344, y: 80, w: 44, h: 360, action: { type: 'extendSpike', spikeId: 'sp', sound: 'spike' } },
          { id: 't2', x: 508, y: 80, w: 44, h: 360, action: { type: 'activatePlatform', platformId: 's3', sound: 'slide' } },
          { id: 't3', x: 654, y: 80, w: 44, h: 340, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
        ],
        { spawn: { x: 76, y: 356 }, door: { x: 862, y: 284 } }
      ),
    ],
  },

  // ==========================================================================
  // POINT 9: Twin Tricks (Paired deceptive traps)
  // ==========================================================================
  {
    id: 9,
    title: 'Twin Tricks',
    subtitle: 'Expect two lies',
    palette: POINT_PALETTES.stone,
    mapPos: { x: 678, y: 232 },
    levels: [
      makeRoom(
        1,
        'Twin Tricks',
        'Drop and spike',
        POINT_PALETTES.stone,
        [
          { id: 'f1', x: 32, y: 420, w: 220, h: 120, kind: 'solid' },
          { id: 'fall', x: 252, y: 420, w: 76, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1450 },
          { id: 'f2', x: 386, y: 420, w: 542, h: 120, kind: 'solid' },
        ],
        [{ id: 's1', x: 604, y: 420, w: 38, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 }],
        [{ id: 't1', x: 526, y: 120, w: 38, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } }]
      ),
      makeRoom(
        2,
        'Twin Tricks',
        'Stair fade',
        POINT_PALETTES.stone,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 360, y: 48, w: 108, h: 64, kind: 'crusher', moveTo: { x: 360, y: 356 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'van', x: 560, y: 318, w: 112, h: 26, kind: 'vanishing', stepTriggered: true, vanishDelay: 0.3 },
          { id: 'top', x: 740, y: 292, w: 188, h: 28, kind: 'solid' },
        ],
        [],
        [{ id: 't1', x: 278, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } }],
        { door: { x: 842, y: 216 } }
      ),
      makeRoom(
        3,
        'Twin Tricks',
        'Door decoy',
        POINT_PALETTES.stone,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'step', x: 530, y: 354, w: 140, h: 26, kind: 'solid', startHidden: true },
          { id: 'top', x: 734, y: 292, w: 194, h: 28, kind: 'solid' },
        ],
        [{ id: 'sp', x: 820, y: 420, w: 48, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 }],
        [
          {
            id: 't1',
            x: 696,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 826, y: 216, speed: 740, sound: 'slide' },
                { type: 'revealPlatform', platformId: 'step', sound: 'click' },
                { type: 'extendSpike', spikeId: 'sp', sound: 'spike' },
              ],
            },
          },
        ]
      ),
      makeRoom(
        4,
        'Twin Tricks',
        'Mirrored slide',
        POINT_PALETTES.stone,
        [
          { id: 'f1', x: 32, y: 420, w: 300, h: 120, kind: 'solid' },
          { id: 'm1', x: 394, y: 400, w: 144, h: 26, kind: 'moving', moveTo: { x: 432, y: 400 }, moveSpeed: 280 },
          { id: 'f2', x: 642, y: 420, w: 286, h: 120, kind: 'solid' },
        ],
        [],
        [
          { id: 'tr1', x: 224, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } },
          { id: 'tm', x: 316, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } },
          { id: 'tr2', x: 646, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: false, sound: 'flip' } },
        ]
      ),
      makeRoom(
        5,
        'Twin Tricks',
        'Run and flee',
        POINT_PALETTES.stone,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 430, y: 48 }, moveSpeed: 98, shakeOnStop: true },
          { id: 'f1', x: 32, y: 420, w: 180, h: 120, kind: 'solid' },
          { id: 'fp', x: 268, y: 412, w: 122, h: 26, kind: 'falling', stepTriggered: true, fallDelay: 0.3, fallGravity: 1400 },
          { id: 'f2', x: 454, y: 420, w: 474, h: 120, kind: 'solid' },
          { id: 'c1', x: 560, y: 48, w: 92, h: 62, kind: 'crusher', moveTo: { x: 560, y: 358 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'bal', x: 702, y: 292, w: 226, h: 28, kind: 'solid' },
        ],
        [
          { id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' },
          { id: 'sp', x: 834, y: 420, w: 48, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 184, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } },
          { id: 't2', x: 482, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
          {
            id: 't3',
            x: 720,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 822, y: 216, speed: 740, sound: 'slide' },
                { type: 'extendSpike', spikeId: 'sp', sound: 'spike' },
              ],
            },
          },
        ],
        { spawn: { x: 108, y: 386 }, useChaseWalls: true }
      ),
    ],
  },

  // ==========================================================================
  // POINT 10: The Finale (5-room grand finale combining every mechanic fairly)
  // ==========================================================================
  {
    id: 10,
    title: 'The Finale',
    subtitle: 'Everything lies',
    palette: POINT_PALETTES.amber,
    mapPos: { x: 726, y: 108 },
    levels: [
      makeRoom(
        1,
        'The Finale',
        'Opening trick',
        POINT_PALETTES.amber,
        [
          { id: 'f1', x: 32, y: 420, w: 180, h: 120, kind: 'solid' },
          { id: 'fp', x: 212, y: 420, w: 72, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.24, fallGravity: 1450 },
          { id: 'f2', x: 342, y: 420, w: 360, h: 120, kind: 'solid' },
          { id: 'van', x: 702, y: 420, w: 74, h: 120, kind: 'vanishing', vanishDelay: 0.2 },
          { id: 'f3', x: 776, y: 420, w: 152, h: 120, kind: 'solid' },
        ],
        [{ id: 's1', x: 500, y: 420, w: 36, h: 22, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 22 }],
        [
          { id: 't1', x: 424, y: 120, w: 38, h: 300, action: { type: 'extendSpike', spikeId: 's1', sound: 'spike' } },
          { id: 't2', x: 668, y: 120, w: 38, h: 300, action: { type: 'vanishPlatform', platformId: 'van', delay: 0.2, sound: 'click' } },
        ]
      ),
      makeRoom(
        2,
        'The Finale',
        'Crusher steps',
        POINT_PALETTES.amber,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'c1', x: 290, y: 48, w: 96, h: 64, kind: 'crusher', moveTo: { x: 290, y: 356 }, moveSpeed: 440, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'm1', x: 454, y: 330, w: 132, h: 26, kind: 'moving', moveTo: { x: 488, y: 330 }, moveSpeed: 280 },
          { id: 'top', x: 688, y: 292, w: 240, h: 28, kind: 'solid' },
        ],
        [],
        [
          { id: 't1', x: 212, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
          { id: 't2', x: 392, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'm1', sound: 'slide' } },
        ],
        { door: { x: 842, y: 216 } }
      ),
      makeRoom(
        3,
        'The Finale',
        'Flipped sky',
        POINT_PALETTES.amber,
        [
          { id: 'f1', x: 32, y: 420, w: 300, h: 120, kind: 'solid' },
          { id: 'f2', x: 394, y: 420, w: 534, h: 120, kind: 'solid' },
          { id: 'c1', x: 680, y: 48, w: 84, h: 60, kind: 'crusher', moveTo: { x: 680, y: 360 }, moveSpeed: 420, lethalWhileMoving: true, shakeOnStop: true },
        ],
        [],
        [
          { id: 'tr1', x: 220, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: true, sound: 'flip' } },
          { id: 'tr2', x: 560, y: 48, w: 28, h: 372, once: false, action: { type: 'reverseControls', enabled: false, sound: 'flip' } },
          { id: 'tc', x: 602, y: 120, w: 42, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
        ]
      ),
      makeRoom(
        4,
        'The Finale',
        'Door chase',
        POINT_PALETTES.amber,
        [
          { id: 'f', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
          { id: 'mid', x: 290, y: 350, w: 186, h: 28, kind: 'solid' },
          { id: 'br', x: 546, y: 326, w: 128, h: 26, kind: 'solid', startHidden: true },
          { id: 'top', x: 744, y: 288, w: 184, h: 28, kind: 'solid' },
        ],
        [{ id: 'sp', x: 822, y: 420, w: 46, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 }],
        [
          {
            id: 't1',
            x: 696,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 356, y: 274, speed: 740, sound: 'slide' },
                { type: 'extendSpike', spikeId: 'sp', sound: 'spike' },
              ],
            },
          },
          {
            id: 't2',
            x: 382,
            y: 230,
            w: 44,
            h: 120,
            requireTriggerId: 't1',
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 822, y: 212, speed: 760, sound: 'slide' },
                { type: 'revealPlatform', platformId: 'br', sound: 'click' },
              ],
            },
          },
        ]
      ),
      makeRoom(
        5,
        'The Finale',
        'The last door',
        POINT_PALETTES.amber,
        [
          { id: 'w', x: -24, y: 48, w: 64, h: 492, kind: 'moving', moveTo: { x: 460, y: 48 }, moveSpeed: 102, shakeOnStop: true },
          { id: 'f1', x: 32, y: 420, w: 152, h: 120, kind: 'solid' },
          { id: 'fp', x: 184, y: 420, w: 68, h: 120, kind: 'falling', stepTriggered: true, fallDelay: 0.3, fallGravity: 1380 },
          { id: 'f2', x: 306, y: 420, w: 622, h: 120, kind: 'solid' },
          { id: 'c1', x: 560, y: 48, w: 92, h: 66, kind: 'crusher', moveTo: { x: 560, y: 354 }, moveSpeed: 410, lethalWhileMoving: true, shakeOnStop: true },
          { id: 'bal', x: 690, y: 288, w: 238, h: 28, kind: 'solid' },
        ],
        [
          { id: 'ws', x: 40, y: 200, w: 18, h: 140, dir: 'right', attachToPlatformId: 'w' },
          { id: 'sp', x: 834, y: 420, w: 48, h: 24, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 24 },
        ],
        [
          { id: 't1', x: 170, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'w', sound: 'slide' } },
          { id: 't2', x: 492, y: 120, w: 40, h: 300, action: { type: 'activatePlatform', platformId: 'c1', sound: 'whoosh' } },
          {
            id: 't3',
            x: 722,
            y: 320,
            w: 44,
            h: 100,
            action: {
              type: 'group',
              actions: [
                { type: 'moveDoor', x: 822, y: 212, speed: 740, sound: 'slide' },
                { type: 'extendSpike', spikeId: 'sp', sound: 'spike' },
              ],
            },
          },
        ],
        { spawn: { x: 108, y: 386 }, useChaseWalls: true }
      ),
    ],
  },
];
