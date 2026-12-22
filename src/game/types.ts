export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 540;
export const TILE_SIZE = 40;

export type ScreenMode = 'TITLE_MENU' | 'WORLD_MAP' | 'PLAYING' | 'POINT_CLEAR' | 'VICTORY';

export type WorldId = 'campaign' | 'classic';

export type SpikeDirection = 'up' | 'down' | 'left' | 'right';

export type PlatformKind = 'solid' | 'falling' | 'vanishing' | 'moving' | 'crusher' | 'wall';

export interface LevelPalette {
  name: string;
  bg: string;
  bgPattern: string;
  platform: string;
  platformTop: string;
  platformCracked: string;
  spike: string;
  doorOuter: string;
  doorInner: string;
  doorGlow: string;
  player: string;
  playerEye: string;
  dust: string;
  hudText: string;
  hudSurface: string;
  accent: string;
  danger: string;
}

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: PlatformKind;
  moveTo?: { x: number; y: number };
  moveSpeed?: number;
  snap?: boolean;
  fallDelay?: number;
  fallGravity?: number;
  vanishDelay?: number;
  stepTriggered?: boolean;
  shakeOnStop?: boolean;
  lethalWhileMoving?: boolean;
  /** Optional subtle crack/seam line as a fair visual tell on replay or keen eyes */
  tell?: 'seam' | 'rivet' | 'none';
  /** Start hidden/non-solid and appear on trigger */
  startHidden?: boolean;
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  dir: SpikeDirection;
  hidden?: boolean;
  extendSpeed?: number;
  extendDistance?: number;
  retractAfter?: number;
  attachToPlatformId?: string;
}

export interface GoalDoorDef {
  x: number;
  y: number;
  w?: number;
  h?: number;
}

export type TrapSound = 'click' | 'whoosh' | 'slam' | 'slide' | 'spike' | 'flip' | 'none';

export type TriggerAction =
  | { type: 'activatePlatform'; platformId: string; sound?: TrapSound }
  | { type: 'revealPlatform'; platformId: string; sound?: TrapSound }
  | { type: 'vanishPlatform'; platformId: string; delay?: number; sound?: TrapSound }
  | { type: 'extendSpike'; spikeId: string; sound?: TrapSound }
  | { type: 'retractSpike'; spikeId: string; sound?: TrapSound }
  | { type: 'moveDoor'; x: number; y: number; speed?: number; sound?: TrapSound }
  | { type: 'reverseControls'; enabled: boolean; sound?: TrapSound }
  | { type: 'shake'; intensity: number; duration: number }
  | { type: 'group'; actions: TriggerAction[] };

export interface TriggerDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  once?: boolean;
  delay?: number;
  requireTriggerId?: string;
  action: TriggerAction;
}

export interface WorldDecal {
  type: 'arrow-right' | 'arrow-left' | 'arrow-up' | 'arrow-down' | 'flip-sign' | 'chevron-warn';
  x: number;
  y: number;
  size?: number;
  alpha?: number;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  palette: LevelPalette;
  spawn: { x: number; y: number };
  door: GoalDoorDef;
  platforms: PlatformDef[];
  spikes: SpikeDef[];
  triggers: TriggerDef[];
  decals?: WorldDecal[];
  startsReversed?: boolean;
  /** Y below which the player dies instantly */
  killY?: number;
  /** Optional node position on the 800x360 illustrated world map */
  mapPos?: { x: number; y: number };
}

export interface HudSnapshot {
  screen: ScreenMode;
  worldId: WorldId;
  /** Active game point index (0..9 for campaign, 0..7 for classic) */
  pointIndex: number;
  pointCount: number;
  /** Active sub-level index within the current game point (0..4 for campaign) */
  subLevelIndex: number;
  subLevelCount: number;
  pointTitle: string;
  levelTitle: string;
  levelSubtitle: string;
  deathsThisRun: number;
  deathsThisPoint: number;
  deathsThisLevel: number;
  elapsedSeconds: number;
  muted: boolean;
  reversed: boolean;
  palette: LevelPalette;
  // Classic 8-level progress (preserved)
  unlockedCount: number;
  completedLevels: number[];
  bestDeaths: Record<number, number>;
  bestRunDeaths: number | null;
  bestRunTime: number | null;
  // 10-point x 5-level campaign progress
  pointUnlockedCount: number;
  completedPoints: number[];
  pointBestDeaths: Record<number, number>;
  pointBestRunDeaths: number | null;
  pointBestRunTime: number | null;
}

export interface PersistentProgress {
  unlockedCount: number;
  completedLevels: number[];
  bestDeaths: Record<number, number>;
  bestRunDeaths: number | null;
  bestRunTime: number | null;
  pointUnlockedCount: number;
  completedPoints: number[];
  pointBestDeaths: Record<number, number>;
  pointBestRunDeaths: number | null;
  pointBestRunTime: number | null;
  muted: boolean;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  scaleX: number;
  scaleY: number;
  runCycle: number;
  dustTimer: number;
  alive: boolean;
  won: boolean;
  deathTimer: number;
  winTimer: number;
  blinkTimer: number;
}

export interface RuntimePlatform extends Required<Pick<PlatformDef, 'id' | 'x' | 'y' | 'w' | 'h' | 'kind'>> {
  startX: number;
  startY: number;
  moveTo?: { x: number; y: number };
  moveSpeed: number;
  snap: boolean;
  fallDelay: number;
  fallGravity: number;
  vanishDelay: number;
  stepTriggered: boolean;
  shakeOnStop: boolean;
  lethalWhileMoving: boolean;
  tell: 'seam' | 'rivet' | 'none';
  vx: number;
  vy: number;
  active: boolean;
  triggered: boolean;
  falling: boolean;
  fallTimer: number;
  vanishing: boolean;
  vanishTimer: number;
  visible: boolean;
  solid: boolean;
  reachedTarget: boolean;
  shakeOffset: number;
  fadeAlpha: number;
}

export interface RuntimeSpike {
  id: string;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  w: number;
  h: number;
  dir: SpikeDirection;
  hidden: boolean;
  extension: number; // 0 = retracted, 1 = fully extended
  targetExtension: number;
  extendSpeed: number;
  extendDistance: number;
  retractAfter: number;
  extendedTimer: number;
  attachToPlatformId?: string;
  offsetX: number;
  offsetY: number;
}

export interface RuntimeTrigger {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  once: boolean;
  delay: number;
  requireTriggerId?: string;
  action: TriggerAction;
  fired: boolean;
  pending: boolean;
  delayTimer: number;
}

export interface RuntimeDoor {
  x: number;
  y: number;
  w: number;
  h: number;
  targetX: number;
  targetY: number;
  speed: number;
  moving: boolean;
  openProgress: number; // 0 closed, 1 open
  shiftCount: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vr: number;
  shape: 'square' | 'circle';
}

export interface FloatingCue {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  kind: 'reverse' | 'normal';
}
