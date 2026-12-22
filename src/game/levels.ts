import type { LevelDef, LevelPalette } from './types';

const PALETTES: Record<string, LevelPalette> = {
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
    hudText: '#231d16',
    hudSurface: 'rgba(230, 216, 190, 0.78)',
    accent: '#b85c38',
    danger: '#b42318',
  },
  terracotta: {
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
    hudText: '#291a16',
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
    hudText: '#192026',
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
    hudText: '#2a1c1f',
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
    hudText: '#1c221b',
    hudSurface: 'rgba(201, 209, 194, 0.8)',
    accent: '#4a6b48',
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
    hudText: '#262012',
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
    hudText: '#211a26',
    hudSurface: 'rgba(207, 196, 212, 0.8)',
    accent: '#5f4378',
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
    hudText: '#1b1815',
    hudSurface: 'rgba(211, 207, 200, 0.82)',
    accent: '#a94e22',
    danger: '#b42318',
  },
};

export const LEVELS: LevelDef[] = [
  // --------------------------------------------------------------------------
  // LEVEL 1: Simple Walk (Collapsible edge + vanishing doormat)
  // --------------------------------------------------------------------------
  {
    id: 1,
    title: 'Simple Walk',
    subtitle: 'Trust the floor',
    palette: PALETTES.sand,
    spawn: { x: 86, y: 366 },
    door: { x: 838, y: 324, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'p-start', x: 32, y: 400, w: 256, h: 140, kind: 'solid' },
      // Collapsible slab — looks completely identical to normal floor until triggered
      { id: 'p-fall-1', x: 288, y: 400, w: 72, h: 140, kind: 'falling', fallDelay: 0.14, fallGravity: 1550 },
      { id: 'p-mid', x: 416, y: 400, w: 306, h: 140, kind: 'solid' },
      // Vanishing doormat — generous reaction window & short 72px hop to door ledge
      { id: 'p-vanish-1', x: 722, y: 400, w: 72, h: 140, kind: 'vanishing', vanishDelay: 0.16 },
      { id: 'p-end', x: 794, y: 400, w: 134, h: 140, kind: 'solid' },
    ],
    spikes: [],
    triggers: [
      {
        id: 't-fall-1',
        x: 244,
        y: 120,
        w: 44,
        h: 320,
        action: {
          type: 'group',
          actions: [
            { type: 'activatePlatform', platformId: 'p-fall-1', sound: 'whoosh' },
            { type: 'shake', intensity: 4, duration: 0.14 },
          ],
        },
      },
      {
        id: 't-vanish-1',
        x: 682,
        y: 120,
        w: 44,
        h: 320,
        action: {
          type: 'vanishPlatform',
          platformId: 'p-vanish-1',
          delay: 0.14,
          sound: 'click',
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 2: Look Down (Hidden popup spikes along flat floors & steps)
  // --------------------------------------------------------------------------
  {
    id: 2,
    title: 'Look Down',
    subtitle: 'Watch your step',
    palette: PALETTES.terracotta,
    spawn: { x: 80, y: 386 },
    door: { x: 848, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'floor', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
      { id: 'step-mid', x: 420, y: 356, w: 184, h: 64, kind: 'solid' },
    ],
    spikes: [
      { id: 'sp-1', x: 262, y: 420, w: 48, h: 26, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 26 },
      { id: 'sp-2', x: 488, y: 356, w: 48, h: 26, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 26 },
      { id: 'sp-3', x: 740, y: 420, w: 48, h: 26, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 26 },
    ],
    triggers: [
      {
        id: 't-sp-1',
        x: 184,
        y: 120,
        w: 36,
        h: 320,
        action: {
          type: 'group',
          actions: [
            { type: 'extendSpike', spikeId: 'sp-1', sound: 'spike' },
            { type: 'shake', intensity: 3, duration: 0.1 },
          ],
        },
      },
      {
        id: 't-sp-2',
        x: 408,
        y: 120,
        w: 36,
        h: 256,
        delay: 0.08,
        action: {
          type: 'group',
          actions: [
            { type: 'extendSpike', spikeId: 'sp-2', sound: 'spike' },
            { type: 'shake', intensity: 3, duration: 0.1 },
          ],
        },
      },
      {
        id: 't-sp-3',
        x: 662,
        y: 120,
        w: 36,
        h: 320,
        action: {
          type: 'group',
          actions: [
            { type: 'extendSpike', spikeId: 'sp-3', sound: 'spike' },
            { type: 'shake', intensity: 3.5, duration: 0.11 },
          ],
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 3: Heavy Sky (Falling ceiling crushers that become climbable blocks)
  // --------------------------------------------------------------------------
  {
    id: 3,
    title: 'Heavy Sky',
    subtitle: 'Mind the ceiling',
    palette: PALETTES.slate,
    spawn: { x: 80, y: 386 },
    door: { x: 852, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },
      { id: 'floor', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },

      // Slower, fairer drops (h=68 -> top sits at y=352, effortless climb!)
      {
        id: 'crush-1',
        x: 240,
        y: 48,
        w: 108,
        h: 68,
        kind: 'crusher',
        moveTo: { x: 240, y: 352 },
        moveSpeed: 540,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
      {
        id: 'crush-2',
        x: 458,
        y: 48,
        w: 112,
        h: 68,
        kind: 'crusher',
        moveTo: { x: 458, y: 352 },
        moveSpeed: 570,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
      {
        id: 'crush-3',
        x: 686,
        y: 48,
        w: 100,
        h: 68,
        kind: 'crusher',
        moveTo: { x: 686, y: 352 },
        moveSpeed: 600,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
    ],
    spikes: [],
    triggers: [
      {
        id: 't-c1',
        x: 162,
        y: 120,
        w: 44,
        h: 320,
        action: { type: 'activatePlatform', platformId: 'crush-1', sound: 'whoosh' },
      },
      {
        id: 't-c2',
        x: 382,
        y: 120,
        w: 44,
        h: 320,
        action: { type: 'activatePlatform', platformId: 'crush-2', sound: 'whoosh' },
      },
      {
        id: 't-c3',
        x: 616,
        y: 120,
        w: 44,
        h: 320,
        action: { type: 'activatePlatform', platformId: 'crush-3', sound: 'whoosh' },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 4: Shy Exit (Moving goal door shifts twice + collapsing floor)
  // --------------------------------------------------------------------------
  {
    id: 4,
    title: 'Shy Exit',
    subtitle: 'Catch the door',
    palette: PALETTES.rose,
    spawn: { x: 84, y: 386 },
    door: { x: 836, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'floor-l', x: 32, y: 420, w: 668, h: 120, kind: 'solid' },
      { id: 'floor-trap', x: 700, y: 420, w: 84, h: 120, kind: 'falling', fallDelay: 0.14, fallGravity: 1550 },
      { id: 'floor-r', x: 784, y: 420, w: 144, h: 120, kind: 'solid' },

      // Elevated middle island (76px above floor — generous jump!)
      { id: 'island-mid', x: 356, y: 344, w: 180, h: 28, kind: 'solid' },
      // Hidden bridge that pops in when the door flees a second time
      { id: 'bridge-hidden', x: 590, y: 340, w: 130, h: 24, kind: 'solid', startHidden: true },
      // Final upper ledge
      { id: 'ledge-final', x: 774, y: 304, w: 154, h: 28, kind: 'solid' },
    ],
    spikes: [
      { id: 'sp-stubborn', x: 814, y: 420, w: 40, h: 26, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 26 },
    ],
    triggers: [
      {
        id: 't-door-1',
        x: 640,
        y: 260,
        w: 44,
        h: 180,
        action: {
          type: 'group',
          actions: [
            { type: 'activatePlatform', platformId: 'floor-trap', sound: 'whoosh' },
            { type: 'moveDoor', x: 422, y: 268, speed: 780, sound: 'slide' },
            { type: 'extendSpike', spikeId: 'sp-stubborn', sound: 'spike' },
            { type: 'shake', intensity: 4, duration: 0.14 },
          ],
        },
      },
      {
        id: 't-door-2',
        x: 472,
        y: 220,
        w: 40,
        h: 124,
        delay: 0.04,
        requireTriggerId: 't-door-1',
        action: {
          type: 'group',
          actions: [
            { type: 'moveDoor', x: 836, y: 228, speed: 820, sound: 'slide' },
            { type: 'revealPlatform', platformId: 'bridge-hidden', sound: 'click' },
            { type: 'shake', intensity: 3, duration: 0.1 },
          ],
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 5: Tight Squeeze (Sliding platforms + fairer chasing wall)
  // --------------------------------------------------------------------------
  {
    id: 5,
    title: 'Tight Squeeze',
    subtitle: 'Keep moving',
    palette: PALETTES.sage,
    spawn: { x: 112, y: 386 },
    door: { x: 856, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      // Fairer chasing left wall (108 px/s vs player's 290 px/s!)
      {
        id: 'wall-chase',
        x: -24,
        y: 48,
        w: 64,
        h: 492,
        kind: 'moving',
        moveTo: { x: 604, y: 48 },
        moveSpeed: 108,
        lethalWhileMoving: false,
        shakeOnStop: true,
      },

      { id: 'floor-l', x: 32, y: 420, w: 208, h: 120, kind: 'solid' },

      // Wider sliding platforms with gentler shifts
      {
        id: 'mv-1',
        x: 292,
        y: 394,
        w: 116,
        h: 26,
        kind: 'moving',
        moveTo: { x: 334, y: 394 },
        moveSpeed: 340,
      },
      {
        id: 'mv-2',
        x: 492,
        y: 374,
        w: 112,
        h: 26,
        kind: 'moving',
        moveTo: { x: 492, y: 336 },
        moveSpeed: 320,
      },

      { id: 'floor-r', x: 656, y: 420, w: 272, h: 120, kind: 'solid' },
    ],
    spikes: [
      { id: 'sp-wall-1', x: 40, y: 200, w: 18, h: 140, dir: 'right', hidden: false, attachToPlatformId: 'wall-chase' },
      { id: 'sp-end', x: 758, y: 420, w: 40, h: 26, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 26 },
    ],
    triggers: [
      {
        id: 't-chase',
        x: 196,
        y: 120,
        w: 44,
        h: 320,
        action: {
          type: 'group',
          actions: [
            { type: 'activatePlatform', platformId: 'wall-chase', sound: 'slide' },
            { type: 'activatePlatform', platformId: 'mv-1', sound: 'click' },
            { type: 'shake', intensity: 4, duration: 0.16 },
          ],
        },
      },
      {
        id: 't-mv2',
        x: 368,
        y: 120,
        w: 44,
        h: 320,
        action: {
          type: 'activatePlatform',
          platformId: 'mv-2',
          sound: 'slide',
        },
      },
      {
        id: 't-end-spike',
        x: 668,
        y: 120,
        w: 44,
        h: 320,
        action: {
          type: 'extendSpike',
          spikeId: 'sp-end',
          sound: 'spike',
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 6: Backward Day (Unmarked surprise reverse-controls stretch)
  // --------------------------------------------------------------------------
  {
    id: 6,
    title: 'Backward Day',
    subtitle: 'Left is right',
    palette: PALETTES.ochre,
    spawn: { x: 80, y: 386 },
    door: { x: 856, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'floor-1', x: 32, y: 420, w: 308, h: 120, kind: 'solid' },
      // Forgiving 64px gaps during reversed controls
      { id: 'floor-2', x: 404, y: 420, w: 196, h: 120, kind: 'solid' },
      { id: 'floor-3', x: 664, y: 420, w: 264, h: 120, kind: 'solid' },
    ],
    spikes: [
      { id: 'sp-rev-1', x: 484, y: 420, w: 40, h: 24, dir: 'up', hidden: false },
      { id: 'sp-end', x: 758, y: 420, w: 40, h: 24, dir: 'up', hidden: true, extendSpeed: 8.5, extendDistance: 24 },
    ],
    triggers: [
      {
        id: 't-rev-on',
        x: 212,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: {
          type: 'reverseControls',
          enabled: true,
          sound: 'flip',
        },
      },
      {
        id: 't-rev-off',
        x: 682,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: {
          type: 'reverseControls',
          enabled: false,
          sound: 'flip',
        },
      },
      {
        id: 't-end',
        x: 706,
        y: 120,
        w: 36,
        h: 320,
        action: {
          type: 'extendSpike',
          spikeId: 'sp-end',
          sound: 'spike',
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 7: False Bridge (Combo: falling step + spike + sliding stone + crusher)
  // --------------------------------------------------------------------------
  {
    id: 7,
    title: 'False Bridge',
    subtitle: 'Nothing stays still',
    palette: PALETTES.plum,
    spawn: { x: 76, y: 356 },
    door: { x: 862, y: 284, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'start', x: 32, y: 390, w: 146, h: 150, kind: 'solid' },
      // Wider step-triggered falling stone with generous delay
      {
        id: 'st-1',
        x: 222,
        y: 382,
        w: 128,
        h: 26,
        kind: 'falling',
        stepTriggered: true,
        fallDelay: 0.36,
        fallGravity: 1350,
      },
      { id: 'st-2', x: 396, y: 360, w: 148, h: 26, kind: 'solid' },
      // Wider sliding stone with gentler shift
      {
        id: 'st-3',
        x: 586,
        y: 370,
        w: 128,
        h: 26,
        kind: 'moving',
        moveTo: { x: 614, y: 370 },
        moveSpeed: 280,
      },
      { id: 'end', x: 786, y: 360, w: 142, h: 180, kind: 'solid' },
      // Shorter, slower crusher block (h=48 -> easy hop!)
      {
        id: 'crush-end',
        x: 786,
        y: 48,
        w: 58,
        h: 48,
        kind: 'crusher',
        moveTo: { x: 786, y: 312 },
        moveSpeed: 420,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
    ],
    spikes: [
      { id: 'sp-st2', x: 446, y: 360, w: 30, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 },
    ],
    triggers: [
      {
        id: 't-sp-st2',
        x: 344,
        y: 80,
        w: 44,
        h: 360,
        action: { type: 'extendSpike', spikeId: 'sp-st2', sound: 'spike' },
      },
      {
        id: 't-st3',
        x: 508,
        y: 80,
        w: 44,
        h: 360,
        action: { type: 'activatePlatform', platformId: 'st-3', sound: 'slide' },
      },
      {
        id: 't-crush-end',
        x: 654,
        y: 80,
        w: 44,
        h: 340,
        action: { type: 'activatePlatform', platformId: 'crush-end', sound: 'whoosh' },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // LEVEL 8: The Last Door (Grand finale with zero tells & fair reaction timing)
  // --------------------------------------------------------------------------
  {
    id: 8,
    title: 'The Last Door',
    subtitle: 'Everything lies',
    palette: PALETTES.ash,
    spawn: { x: 74, y: 386 },
    door: { x: 856, y: 344, w: 48, h: 76 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'start', x: 32, y: 420, w: 122, h: 120, kind: 'solid' },
      {
        id: 'pad-fall',
        x: 154,
        y: 420,
        w: 66,
        h: 120,
        kind: 'falling',
        stepTriggered: true,
        fallDelay: 0.34,
        fallGravity: 1350,
      },
      { id: 'mid-floor', x: 274, y: 420, w: 654, h: 120, kind: 'solid' },

      // Slower crusher that drops onto y=420 (top at 354) to become an easy stair to the moved door
      {
        id: 'final-crusher',
        x: 560,
        y: 48,
        w: 92,
        h: 66,
        kind: 'crusher',
        moveTo: { x: 560, y: 354 },
        moveSpeed: 400,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },

      // Lower, wider upper ledge where the door escapes to (66px up from crusher top, easy hop!)
      { id: 'door-ledge', x: 688, y: 288, w: 164, h: 28, kind: 'solid' },
    ],
    spikes: [
      { id: 'sp-mid', x: 406, y: 420, w: 32, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 },
      { id: 'sp-decoy', x: 834, y: 420, w: 52, h: 24, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 24 },
    ],
    triggers: [
      {
        id: 't-rev-on',
        x: 276,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: { type: 'reverseControls', enabled: true, sound: 'flip' },
      },
      {
        id: 't-sp-mid',
        x: 316,
        y: 120,
        w: 36,
        h: 320,
        action: { type: 'extendSpike', spikeId: 'sp-mid', sound: 'spike' },
      },
      {
        id: 't-rev-off',
        x: 488,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: { type: 'reverseControls', enabled: false, sound: 'flip' },
      },
      {
        id: 't-crush',
        x: 496,
        y: 120,
        w: 36,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'final-crusher', sound: 'whoosh' },
      },
      {
        id: 't-door-escape',
        x: 722,
        y: 320,
        w: 44,
        h: 100,
        action: {
          type: 'group',
          actions: [
            { type: 'moveDoor', x: 742, y: 212, speed: 720, sound: 'slide' },
            { type: 'extendSpike', spikeId: 'sp-decoy', sound: 'spike' },
            { type: 'shake', intensity: 4, duration: 0.14 },
          ],
        },
      },
    ],
  },
];

// Coordinates in the 800x360 world map viewBox for the 8 Classic levels
export const CLASSIC_MAP_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 78, y: 274 },
  { x: 170, y: 196 },
  { x: 266, y: 256 },
  { x: 358, y: 148 },
  { x: 462, y: 214 },
  { x: 556, y: 122 },
  { x: 646, y: 222 },
  { x: 726, y: 112 },
];

// Five brand-new handcrafted deceptive levels built specifically for the interactive World Map
export const MAP_LEVELS: LevelDef[] = [
  // --------------------------------------------------------------------------
  // MAP 1: Twin Collapse (Two fair bridge collapses + one gentle popup spike)
  // --------------------------------------------------------------------------
  {
    id: 1,
    title: 'Twin Collapse',
    subtitle: 'Short steps forward',
    palette: PALETTES.sand,
    spawn: { x: 80, y: 366 },
    door: { x: 844, y: 324, w: 48, h: 76 },
    mapPos: { x: 108, y: 256 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'm1-start', x: 32, y: 400, w: 190, h: 140, kind: 'solid' },
      // Collapses gently after you step onto it
      {
        id: 'm1-fall-1',
        x: 222,
        y: 400,
        w: 84,
        h: 140,
        kind: 'falling',
        stepTriggered: true,
        fallDelay: 0.28,
        fallGravity: 1450,
      },
      { id: 'm1-mid', x: 374, y: 400, w: 280, h: 140, kind: 'solid' },
      // Vanishes right before the door ledge (72px hop)
      {
        id: 'm1-vanish',
        x: 654,
        y: 400,
        w: 72,
        h: 140,
        kind: 'vanishing',
        vanishDelay: 0.26,
      },
      { id: 'm1-end', x: 726, y: 400, w: 202, h: 140, kind: 'solid' },
    ],
    spikes: [
      { id: 'm1-sp', x: 492, y: 400, w: 36, h: 24, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 24 },
    ],
    triggers: [
      {
        id: 't-m1-sp',
        x: 422,
        y: 120,
        w: 40,
        h: 300,
        action: { type: 'extendSpike', spikeId: 'm1-sp', sound: 'spike' },
      },
      {
        id: 't-m1-vanish',
        x: 626,
        y: 120,
        w: 40,
        h: 300,
        action: { type: 'vanishPlatform', platformId: 'm1-vanish', delay: 0.24, sound: 'click' },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // MAP 2: Drop Stairs (Ascending climb with a slow helpful crusher + slide)
  // --------------------------------------------------------------------------
  {
    id: 2,
    title: 'Drop Stairs',
    subtitle: 'Climb carefully',
    palette: PALETTES.terracotta,
    spawn: { x: 80, y: 386 },
    door: { x: 842, y: 184, w: 48, h: 76 },
    mapPos: { x: 256, y: 158 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'm2-floor', x: 32, y: 420, w: 928, h: 120, kind: 'solid' },
      // Slow ceiling block drops onto y=420 (top at 362 -> effortless 58px step!)
      {
        id: 'm2-crush',
        x: 244,
        y: 48,
        w: 112,
        h: 58,
        kind: 'crusher',
        moveTo: { x: 244, y: 362 },
        moveSpeed: 390,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
      // Middle step slides right slightly as you approach
      {
        id: 'm2-slide',
        x: 416,
        y: 332,
        w: 132,
        h: 28,
        kind: 'moving',
        moveTo: { x: 452, y: 332 },
        moveSpeed: 280,
      },
      // Third step drops after a generous beat
      {
        id: 'm2-vanish',
        x: 618,
        y: 294,
        w: 114,
        h: 26,
        kind: 'vanishing',
        stepTriggered: true,
        vanishDelay: 0.34,
      },
      // High goal landing (294 -> 260 is only 34px up!)
      { id: 'm2-goal', x: 778, y: 260, w: 150, h: 28, kind: 'solid' },
    ],
    spikes: [],
    triggers: [
      {
        id: 't-m2-crush',
        x: 162,
        y: 120,
        w: 44,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm2-crush', sound: 'whoosh' },
      },
      {
        id: 't-m2-slide',
        x: 344,
        y: 120,
        w: 44,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm2-slide', sound: 'slide' },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // MAP 3: Door Swap (Goal shifts across the room twice with fair stairs)
  // --------------------------------------------------------------------------
  {
    id: 3,
    title: 'Door Swap',
    subtitle: 'Follow the exit',
    palette: PALETTES.slate,
    spawn: { x: 84, y: 386 },
    door: { x: 838, y: 344, w: 48, h: 76 },
    mapPos: { x: 416, y: 268 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'm3-floor', x: 32, y: 420, w: 896, h: 120, kind: 'solid' },
      // Wide middle shelf (72px above floor)
      { id: 'm3-shelf', x: 256, y: 348, w: 210, h: 28, kind: 'solid' },
      // Helpful stepping bridge that appears when door jumps up-right
      { id: 'm3-bridge', x: 548, y: 322, w: 136, h: 26, kind: 'solid', startHidden: true },
      // Top-right door perch
      { id: 'm3-top', x: 752, y: 284, w: 176, h: 28, kind: 'solid' },
    ],
    spikes: [
      { id: 'm3-sp-old', x: 816, y: 420, w: 48, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
    ],
    triggers: [
      {
        id: 't-m3-flee-1',
        x: 688,
        y: 300,
        w: 44,
        h: 120,
        action: {
          type: 'group',
          actions: [
            { type: 'moveDoor', x: 336, y: 272, speed: 740, sound: 'slide' },
            { type: 'extendSpike', spikeId: 'm3-sp-old', sound: 'spike' },
            { type: 'shake', intensity: 3.5, duration: 0.12 },
          ],
        },
      },
      {
        id: 't-m3-flee-2',
        x: 374,
        y: 228,
        w: 44,
        h: 120,
        requireTriggerId: 't-m3-flee-1',
        delay: 0.04,
        action: {
          type: 'group',
          actions: [
            { type: 'moveDoor', x: 826, y: 208, speed: 780, sound: 'slide' },
            { type: 'revealPlatform', platformId: 'm3-bridge', sound: 'click' },
            { type: 'shake', intensity: 3, duration: 0.1 },
          ],
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // MAP 4: Mirror Run (Surprise reverse-controls strip + slow final crusher)
  // --------------------------------------------------------------------------
  {
    id: 4,
    title: 'Mirror Run',
    subtitle: 'Opposite instinct',
    palette: PALETTES.ochre,
    spawn: { x: 78, y: 386 },
    door: { x: 852, y: 344, w: 48, h: 76 },
    mapPos: { x: 562, y: 142 },
    platforms: [
      { id: 'wall-l', x: 0, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      { id: 'm4-f1', x: 32, y: 420, w: 320, h: 120, kind: 'solid' },
      // Gentle 62px gap while controls are mirrored
      { id: 'm4-f2', x: 414, y: 420, w: 220, h: 120, kind: 'solid' },
      // Back to normal right before final stretch
      { id: 'm4-f3', x: 696, y: 420, w: 232, h: 120, kind: 'solid' },
      // Short slow crusher block in front of door (h=54)
      {
        id: 'm4-crush',
        x: 734,
        y: 48,
        w: 68,
        h: 54,
        kind: 'crusher',
        moveTo: { x: 734, y: 366 },
        moveSpeed: 410,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
    ],
    spikes: [
      { id: 'm4-sp', x: 506, y: 420, w: 32, h: 22, dir: 'up', hidden: true, extendSpeed: 7.5, extendDistance: 22 },
    ],
    triggers: [
      {
        id: 't-m4-rev-on',
        x: 244,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: { type: 'reverseControls', enabled: true, sound: 'flip' },
      },
      {
        id: 't-m4-sp',
        x: 444,
        y: 120,
        w: 36,
        h: 300,
        action: { type: 'extendSpike', spikeId: 'm4-sp', sound: 'spike' },
      },
      {
        id: 't-m4-rev-off',
        x: 642,
        y: 48,
        w: 28,
        h: 372,
        once: false,
        action: { type: 'reverseControls', enabled: false, sound: 'flip' },
      },
      {
        id: 't-m4-crush',
        x: 668,
        y: 120,
        w: 36,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm4-crush', sound: 'whoosh' },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // MAP 5: Final Path (Brisk map finale combining wall, fall, slide & door)
  // --------------------------------------------------------------------------
  {
    id: 5,
    title: 'Final Path',
    subtitle: 'One last leap',
    palette: PALETTES.rose,
    spawn: { x: 108, y: 386 },
    door: { x: 856, y: 344, w: 48, h: 76 },
    mapPos: { x: 702, y: 214 },
    platforms: [
      { id: 'wall-r', x: 928, y: 0, w: 32, h: 540, kind: 'wall' },
      { id: 'ceil', x: 0, y: 0, w: 960, h: 48, kind: 'wall' },

      // Gentle chasing wall (98 px/s vs player 290 px/s!)
      {
        id: 'm5-wall',
        x: -24,
        y: 48,
        w: 64,
        h: 492,
        kind: 'moving',
        moveTo: { x: 430, y: 48 },
        moveSpeed: 98,
        lethalWhileMoving: false,
        shakeOnStop: true,
      },

      { id: 'm5-start', x: 32, y: 420, w: 162, h: 120, kind: 'solid' },
      // Falling bridge with generous delay
      {
        id: 'm5-fall',
        x: 248,
        y: 410,
        w: 118,
        h: 26,
        kind: 'falling',
        stepTriggered: true,
        fallDelay: 0.3,
        fallGravity: 1400,
      },
      // Sliding mid step
      {
        id: 'm5-slide',
        x: 424,
        y: 388,
        w: 114,
        h: 26,
        kind: 'moving',
        moveTo: { x: 456, y: 388 },
        moveSpeed: 290,
      },
      { id: 'm5-floor', x: 590, y: 420, w: 338, h: 120, kind: 'solid' },

      // Helpful crusher becomes the step (top at 358 -> 68px hop to balcony y=290!)
      {
        id: 'm5-crush',
        x: 616,
        y: 48,
        w: 92,
        h: 62,
        kind: 'crusher',
        moveTo: { x: 616, y: 358 },
        moveSpeed: 420,
        lethalWhileMoving: true,
        shakeOnStop: true,
      },
      // Balcony where the door escapes to
      { id: 'm5-balcony', x: 744, y: 290, w: 184, h: 28, kind: 'solid' },
    ],
    spikes: [
      { id: 'm5-sp-wall', x: 40, y: 200, w: 18, h: 140, dir: 'right', hidden: false, attachToPlatformId: 'm5-wall' },
      { id: 'm5-sp-old', x: 836, y: 420, w: 48, h: 24, dir: 'up', hidden: true, extendSpeed: 8, extendDistance: 24 },
    ],
    triggers: [
      {
        id: 't-m5-start',
        x: 188,
        y: 120,
        w: 44,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm5-wall', sound: 'slide' },
      },
      {
        id: 't-m5-slide',
        x: 356,
        y: 120,
        w: 44,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm5-slide', sound: 'slide' },
      },
      {
        id: 't-m5-crush',
        x: 560,
        y: 120,
        w: 44,
        h: 300,
        action: { type: 'activatePlatform', platformId: 'm5-crush', sound: 'whoosh' },
      },
      {
        id: 't-m5-door',
        x: 742,
        y: 330,
        w: 44,
        h: 90,
        action: {
          type: 'group',
          actions: [
            { type: 'moveDoor', x: 816, y: 214, speed: 740, sound: 'slide' },
            { type: 'extendSpike', spikeId: 'm5-sp-old', sound: 'spike' },
            { type: 'shake', intensity: 4, duration: 0.14 },
          ],
        },
      },
    ],
  },
];

export function getLevelsForWorld(worldId: 'map' | 'classic'): LevelDef[] {
  return worldId === 'map' ? MAP_LEVELS : LEVELS;
}

