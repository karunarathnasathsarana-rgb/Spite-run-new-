import { gameAudio } from './audio';
import { LEVELS } from './levels';
import { WORLD_POINTS } from './worldPoints';
import { loadProgress, saveProgress } from './storage';
import {
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type FloatingCue,
  type HudSnapshot,
  type InputState,
  type LevelDef,
  type Particle,
  type PersistentProgress,
  type PlayerState,
  type RuntimeDoor,
  type RuntimePlatform,
  type RuntimeSpike,
  type RuntimeTrigger,
  type ScreenMode,
  type TriggerAction,
  type WorldId,
} from './types';

// Tight, responsive Level Devil-inspired physics constants
const PLAYER_W = 24;
const PLAYER_H = 34;
const MAX_SPEED = 290;
const GROUND_ACCEL = 3200;
const GROUND_DECEL = 3800;
const AIR_ACCEL = 2400;
const AIR_DECEL = 1800;
const GRAVITY = 1750;
const FALL_GRAVITY_MULT = 1.18;
const MAX_FALL_SPEED = 900;
const JUMP_VEL = -630;
const JUMP_CUT_MULT = 0.52;
const COYOTE_TIME = 0.135;
const JUMP_BUFFER_TIME = 0.135;
const FREEZE_DURATION = 0.14;
const RESPAWN_DURATION = 0.4;
const WIN_TRANSITION_DURATION = 0.56;
const FIXED_STEP = 1 / 120;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudChange: (snapshot: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private accumulator = 0;
  private renderTime = 0;

  private screen: ScreenMode = 'WORLD_MAP';
  private worldId: WorldId = 'campaign';
  private pointIndex = 0;
  private subLevelIndex = 0;
  private level: LevelDef = WORLD_POINTS[0].levels[0];
  private progress: PersistentProgress;

  private deathsThisRun = 0;
  private deathsThisPoint = 0;
  private deathsThisLevel = 0;
  private elapsedSeconds = 0;
  private reversed = false;

  private freezeTimer = 0;
  private shakeIntensity = 0;
  private shakeDuration = 0;
  private shakeTimer = 0;
  private shakeX = 0;
  private shakeY = 0;
  private flashAlpha = 0;
  private levelIntroAlpha = 0;
  private hudDirty = true;
  private lastHudBroadcast = 0;

  private player: PlayerState;
  private platforms: RuntimePlatform[] = [];
  private spikes: RuntimeSpike[] = [];
  private triggers: RuntimeTrigger[] = [];
  private door: RuntimeDoor;
  private particles: Particle[] = [];
  private cues: FloatingCue[] = [];

  private input: InputState = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpPressed: false,
  };

  private viewportScale = 1;
  private viewportOffsetX = 0;
  private viewportOffsetY = 0;

  constructor(canvas: HTMLCanvasElement, onHudChange: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.onHudChange = onHudChange;
    this.progress = loadProgress(LEVELS.length, WORLD_POINTS.length);
    gameAudio.setMuted(this.progress.muted);

    const first = WORLD_POINTS[0].levels[0];
    this.player = this.createPlayer(first.spawn.x, first.spawn.y);
    this.door = {
      x: first.door.x,
      y: first.door.y,
      w: first.door.w ?? 48,
      h: first.door.h ?? 76,
      targetX: first.door.x,
      targetY: first.door.y,
      speed: 900,
      moving: false,
      openProgress: 0,
      shiftCount: 0,
    };

    this.loadLevel(0, 0, false);
    this.resize();
    this.emitHud();
  }

  private handleFirstGesture = (): void => {
    gameAudio.unlock();
    gameAudio.startMusic();
    window.removeEventListener('pointerdown', this.handleFirstGesture);
    window.removeEventListener('keydown', this.handleFirstGesture);
  };

  public start(): void {
    if (this.rafId !== null) return;
    gameAudio.startMusic();
    window.addEventListener('pointerdown', this.handleFirstGesture, { passive: true });
    window.addEventListener('keydown', this.handleFirstGesture, { passive: true });
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      this.renderTime += rawDt;

      this.update(rawDt);
      this.render();

      if (this.hudDirty || now - this.lastHudBroadcast > 120) {
        if (this.screen === 'PLAYING' || this.hudDirty) {
          this.emitHud();
          this.lastHudBroadcast = now;
          this.hudDirty = false;
        }
      }

      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    window.removeEventListener('pointerdown', this.handleFirstGesture);
    window.removeEventListener('keydown', this.handleFirstGesture);
    gameAudio.stopMusic();
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    const scaleX = width / WORLD_WIDTH;
    const scaleY = height / WORLD_HEIGHT;
    this.viewportScale = Math.min(scaleX, scaleY);
    this.viewportOffsetX = (width - WORLD_WIDTH * this.viewportScale) / 2;
    this.viewportOffsetY = (height - WORLD_HEIGHT * this.viewportScale) / 2;
  }

  public setInput(partial: Partial<InputState>): void {
    if (partial.jumpPressed) {
      this.input.jumpPressed = true;
    }
    if (partial.left !== undefined) this.input.left = partial.left;
    if (partial.right !== undefined) this.input.right = partial.right;
    if (partial.jumpHeld !== undefined) this.input.jumpHeld = partial.jumpHeld;
  }

  public clearInputs(): void {
    this.input.left = false;
    this.input.right = false;
    this.input.jumpHeld = false;
    this.input.jumpPressed = false;
  }

  public startNewGame(worldId?: WorldId): void {
    gameAudio.unlock();
    gameAudio.playUiClick();
    if (worldId) this.worldId = worldId;
    this.deathsThisRun = 0;
    this.deathsThisPoint = 0;
    this.elapsedSeconds = 0;
    this.screen = 'PLAYING';
    this.loadLevel(0, 0, false);
    this.hudDirty = true;
    this.emitHud();
  }

  public openMap(worldId?: WorldId): void {
    gameAudio.unlock();
    gameAudio.playUiClick();
    this.clearInputs();
    if (worldId && worldId !== this.worldId) {
      this.worldId = worldId;
      this.loadLevel(0, 0, false);
    }
    this.screen = 'WORLD_MAP';
    this.hudDirty = true;
    this.emitHud();
  }

  public switchWorld(worldId: WorldId): void {
    if (worldId === this.worldId) return;
    gameAudio.unlock();
    gameAudio.playUiClick();
    this.worldId = worldId;
    this.loadLevel(0, 0, false);
    this.hudDirty = true;
    this.emitHud();
  }

  public selectPoint(pointIndex: number, worldId?: WorldId): void {
    const targetWorld = worldId ?? this.worldId;
    const maxCount = targetWorld === 'campaign' ? WORLD_POINTS.length : LEVELS.length;
    const unlocked = targetWorld === 'campaign' ? this.progress.pointUnlockedCount : this.progress.unlockedCount;
    if (pointIndex < 0 || pointIndex >= maxCount) return;
    if (pointIndex >= unlocked) return;

    gameAudio.unlock();
    gameAudio.playUiClick();
    this.worldId = targetWorld;
    if (this.screen !== 'PLAYING') {
      this.deathsThisRun = 0;
      this.elapsedSeconds = 0;
    }
    this.deathsThisPoint = 0;
    this.screen = 'PLAYING';
    this.loadLevel(pointIndex, 0, false);
    this.hudDirty = true;
    this.emitHud();
  }

  public nextPoint(): void {
    if (this.worldId !== 'campaign') return;
    const nextIdx = this.pointIndex + 1;
    if (nextIdx >= WORLD_POINTS.length) {
      this.openMap('campaign');
      return;
    }
    gameAudio.unlock();
    gameAudio.playUiClick();
    this.deathsThisPoint = 0;
    this.screen = 'PLAYING';
    this.loadLevel(nextIdx, 0, false);
    this.hudDirty = true;
    this.emitHud();
  }

  public restartLevel(): void {
    if (this.screen !== 'PLAYING') return;
    gameAudio.unlock();
    gameAudio.playRespawn();
    this.loadLevel(this.pointIndex, this.subLevelIndex, true);
    this.spawnDustBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h, 8);
    this.hudDirty = true;
  }

  public returnToMenu(): void {
    gameAudio.unlock();
    gameAudio.playUiClick();
    this.clearInputs();
    this.screen = 'WORLD_MAP';
    this.hudDirty = true;
    this.emitHud();
  }

  public toggleMute(): void {
    gameAudio.unlock();
    const next = !this.progress.muted;
    this.progress = { ...this.progress, muted: next };
    gameAudio.setMuted(next);
    saveProgress(this.progress);
    if (!next) gameAudio.playUiClick();
    this.hudDirty = true;
    this.emitHud();
  }

  private createPlayer(x: number, y: number): PlayerState {
    return {
      x,
      y,
      w: PLAYER_W,
      h: PLAYER_H,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      scaleX: 1,
      scaleY: 1,
      runCycle: 0,
      dustTimer: 0,
      alive: true,
      won: false,
      deathTimer: 0,
      winTimer: 0,
      blinkTimer: 2.2,
    };
  }

  private loadLevel(pointIndex: number, subLevelIndex: number, isRespawn: boolean): void {
    if (this.worldId === 'campaign') {
      this.pointIndex = Math.max(0, Math.min(WORLD_POINTS.length - 1, pointIndex));
      const point = WORLD_POINTS[this.pointIndex];
      this.subLevelIndex = Math.max(0, Math.min(point.levels.length - 1, subLevelIndex));
      this.level = point.levels[this.subLevelIndex];
    } else {
      this.pointIndex = Math.max(0, Math.min(LEVELS.length - 1, pointIndex));
      this.subLevelIndex = 0;
      this.level = LEVELS[this.pointIndex];
    }

    if (!isRespawn) {
      this.deathsThisLevel = 0;
      this.levelIntroAlpha = 0.28;
    }

    this.reversed = Boolean(this.level.startsReversed);
    this.freezeTimer = 0;
    this.particles = [];
    this.cues = [];
    this.flashAlpha = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this.player = this.createPlayer(this.level.spawn.x, this.level.spawn.y);

    this.door = {
      x: this.level.door.x,
      y: this.level.door.y,
      w: this.level.door.w ?? 48,
      h: this.level.door.h ?? 76,
      targetX: this.level.door.x,
      targetY: this.level.door.y,
      speed: 900,
      moving: false,
      openProgress: 0,
      shiftCount: 0,
    };

    this.platforms = this.level.platforms.map((p) => {
      const startHidden = Boolean(p.startHidden);
      return {
        id: p.id,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        startX: p.x,
        startY: p.y,
        kind: p.kind ?? 'solid',
        moveTo: p.moveTo ? { ...p.moveTo } : undefined,
        moveSpeed: p.moveSpeed ?? 520,
        snap: Boolean(p.snap),
        fallDelay: p.fallDelay ?? 0.08,
        fallGravity: p.fallGravity ?? 2000,
        vanishDelay: p.vanishDelay ?? 0.05,
        stepTriggered: Boolean(p.stepTriggered),
        shakeOnStop: Boolean(p.shakeOnStop),
        lethalWhileMoving: Boolean(p.lethalWhileMoving),
        tell: p.tell ?? 'none',
        vx: 0,
        vy: 0,
        active: false,
        triggered: false,
        falling: false,
        fallTimer: 0,
        vanishing: false,
        vanishTimer: 0,
        visible: !startHidden,
        solid: !startHidden,
        reachedTarget: false,
        shakeOffset: 0,
        fadeAlpha: startHidden ? 0 : 1,
      };
    });

    this.spikes = this.level.spikes.map((s) => {
      const hidden = Boolean(s.hidden);
      const extendDistance = s.extendDistance ?? (s.dir === 'up' || s.dir === 'down' ? s.h : s.w);
      const attached = s.attachToPlatformId
        ? this.platforms.find((p) => p.id === s.attachToPlatformId)
        : undefined;
      return {
        id: s.id,
        baseX: s.x,
        baseY: s.y,
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h,
        dir: s.dir,
        hidden,
        extension: hidden ? 0 : 1,
        targetExtension: hidden ? 0 : 1,
        extendSpeed: s.extendSpeed ?? 12,
        extendDistance,
        retractAfter: s.retractAfter ?? 0,
        extendedTimer: 0,
        attachToPlatformId: s.attachToPlatformId,
        offsetX: attached ? s.x - attached.x : 0,
        offsetY: attached ? s.y - attached.y : 0,
      };
    });

    this.triggers = this.level.triggers.map((t) => ({
      id: t.id,
      x: t.x,
      y: t.y,
      w: t.w,
      h: t.h,
      once: t.once !== false,
      delay: t.delay ?? 0,
      requireTriggerId: t.requireTriggerId,
      action: t.action,
      fired: false,
      pending: false,
      delayTimer: 0,
    }));

    this.hudDirty = true;
  }

  private emitHud(): void {
    const isCampaign = this.worldId === 'campaign';
    const pointCount = isCampaign ? WORLD_POINTS.length : LEVELS.length;
    const activePoint = isCampaign ? WORLD_POINTS[this.pointIndex] : null;
    const subLevelCount = activePoint ? activePoint.levels.length : 1;

    this.onHudChange({
      screen: this.screen,
      worldId: this.worldId,
      pointIndex: this.pointIndex,
      pointCount,
      subLevelIndex: this.subLevelIndex,
      subLevelCount,
      pointTitle: activePoint ? activePoint.title : this.level.title,
      levelTitle: this.level.title,
      levelSubtitle: this.level.subtitle,
      deathsThisRun: this.deathsThisRun,
      deathsThisPoint: this.deathsThisPoint,
      deathsThisLevel: this.deathsThisLevel,
      elapsedSeconds: this.elapsedSeconds,
      muted: this.progress.muted,
      reversed: this.reversed,
      palette: this.level.palette,
      unlockedCount: this.progress.unlockedCount,
      completedLevels: this.progress.completedLevels,
      bestDeaths: this.progress.bestDeaths,
      bestRunDeaths: this.progress.bestRunDeaths,
      bestRunTime: this.progress.bestRunTime,
      pointUnlockedCount: this.progress.pointUnlockedCount,
      completedPoints: this.progress.completedPoints,
      pointBestDeaths: this.progress.pointBestDeaths,
      pointBestRunDeaths: this.progress.pointBestRunDeaths,
      pointBestRunTime: this.progress.pointBestRunTime,
    });
  }

  private addShake(intensity: number, duration: number): void {
    if (intensity >= this.shakeIntensity || this.shakeTimer <= 0) {
      this.shakeIntensity = intensity;
      this.shakeDuration = duration;
      this.shakeTimer = duration;
    }
  }

  private update(dt: number): void {
    // Update screen shake even during hitstop
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const decay = this.shakeDuration > 0 ? this.shakeTimer / this.shakeDuration : 0;
      const mag = this.shakeIntensity * decay;
      this.shakeX = (Math.random() * 2 - 1) * mag;
      this.shakeY = (Math.random() * 2 - 1) * mag;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 3.8);
    }

    if (this.levelIntroAlpha > 0) {
      this.levelIntroAlpha = Math.max(0, this.levelIntroAlpha - dt * 1.4);
    }

    // Ambient idle animation on menu / victory
    if (this.screen !== 'PLAYING') {
      this.updateParticles(dt);
      return;
    }

    // Hitstop freeze frame for juicy death impact
    if (this.freezeTimer > 0) {
      this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      return;
    }

    // Run timer only while playing actively
    if (!this.player.won) {
      this.elapsedSeconds += dt;
    }

    // Update particles & floating cues
    this.updateParticles(dt);
    this.updateCues(dt);

    // Fixed-step physics accumulator for rock-solid collision consistency across refresh rates
    this.accumulator += dt;
    let steps = 0;
    while (this.accumulator >= FIXED_STEP && steps < 8) {
      this.fixedUpdate(FIXED_STEP);
      this.accumulator -= FIXED_STEP;
      steps++;
    }
  }

  private fixedUpdate(dt: number): void {
    const p = this.player;

    // Handle death respawn countdown
    if (!p.alive) {
      p.deathTimer += dt;
      if (p.deathTimer >= RESPAWN_DURATION - FREEZE_DURATION) {
        this.loadLevel(this.pointIndex, this.subLevelIndex, true);
        gameAudio.playRespawn();
        this.spawnDustBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h, 8);
      }
      return;
    }

    // Handle win transition countdown
    if (p.won) {
      p.winTimer += dt;
      this.door.openProgress = Math.min(1, this.door.openProgress + dt * 4.5);
      p.scaleX = moveToward(p.scaleX, 0.25, dt * 3.2);
      p.scaleY = moveToward(p.scaleY, 1.35, dt * 2.4);
      const doorCenterX = this.door.x + this.door.w / 2 - p.w / 2;
      const doorCenterY = this.door.y + this.door.h - p.h;
      p.x = moveToward(p.x, doorCenterX, dt * 240);
      p.y = moveToward(p.y, doorCenterY, dt * 240);

      if (p.winTimer >= WIN_TRANSITION_DURATION) {
        this.advanceAfterLevelComplete();
      }
      return;
    }

    // Update pending triggers
    this.updateTriggers(dt);

    // Update moving/falling/vanishing platforms
    this.updatePlatforms(dt);

    // Update spikes
    this.updateSpikes(dt);

    // Update door slide
    this.updateDoor(dt);

    // Update player movement & collisions
    this.updatePlayer(dt);

    // Check trigger overlaps after player moves
    this.checkTriggerOverlaps();

    // Check hazards (spikes, falling crushers, pit)
    this.checkHazards();

    // Check goal door arrival
    if (p.alive && !p.won && !this.door.moving) {
      const doorHitbox: Rect = {
        x: this.door.x + 8,
        y: this.door.y + 8,
        w: this.door.w - 16,
        h: this.door.h - 10,
      };
      if (rectsOverlap(p, doorHitbox)) {
        this.triggerLevelWin();
      }
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;

    // Squash & stretch recovery
    p.scaleX = moveToward(p.scaleX, 1, dt * 4.8);
    p.scaleY = moveToward(p.scaleY, 1, dt * 4.8);

    // Blink animation
    p.blinkTimer -= dt;
    if (p.blinkTimer < -0.11) {
      p.blinkTimer = 2.0 + Math.random() * 2.6;
    }

    // Determine horizontal input (respecting reverse-controls trap!)
    const rawLeft = this.input.left;
    const rawRight = this.input.right;
    const moveDir = (rawRight ? 1 : 0) - (rawLeft ? 1 : 0);
    const effectiveDir = this.reversed ? -moveDir : moveDir;

    if (effectiveDir !== 0) {
      p.facing = effectiveDir > 0 ? 1 : -1;
      const accel = p.grounded ? GROUND_ACCEL : AIR_ACCEL;
      p.vx = moveToward(p.vx, effectiveDir * MAX_SPEED, accel * dt);
    } else {
      const decel = p.grounded ? GROUND_DECEL : AIR_DECEL;
      p.vx = moveToward(p.vx, 0, decel * dt);
    }

    // Coyote time & jump buffer
    if (p.grounded) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (this.input.jumpPressed) {
      p.jumpBufferTimer = JUMP_BUFFER_TIME;
      this.input.jumpPressed = false;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    // Execute jump
    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = JUMP_VEL;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.72;
      p.scaleY = 1.3;
      gameAudio.playJump();
      this.spawnDustBurst(p.x + p.w / 2, p.y + p.h, 6);
    }

    // Variable jump height cut
    if (!this.input.jumpHeld && p.vy < -220) {
      p.vy *= Math.pow(JUMP_CUT_MULT, dt * 60);
    }

    // Apply gravity (heavier when falling for crisp arcade feel)
    const grav = p.vy > 0 ? GRAVITY * FALL_GRAVITY_MULT : GRAVITY;
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + grav * dt);

    // Move horizontally & resolve X collisions
    p.x += p.vx * dt;
    for (const plat of this.platforms) {
      if (!plat.solid) continue;
      if (rectsOverlap(p, plat)) {
        if (p.vx > 0) {
          p.x = plat.x - p.w;
        } else if (p.vx < 0) {
          p.x = plat.x + plat.w;
        } else if (plat.vx > 0) {
          // Chasing wall pushing player right
          p.x = plat.x + plat.w;
        } else if (plat.vx < 0) {
          p.x = plat.x - p.w;
        }
        p.vx = 0;
      }
    }

    // Clamp to world horizontal edges cleanly
    if (p.x < 0) {
      p.x = 0;
      p.vx = 0;
    } else if (p.x + p.w > WORLD_WIDTH) {
      p.x = WORLD_WIDTH - p.w;
      p.vx = 0;
    }

    // Move vertically & resolve Y collisions
    const wasGrounded = p.grounded;
    const preLandVy = p.vy;
    p.grounded = false;
    p.y += p.vy * dt;

    let standingOn: RuntimePlatform | null = null;
    for (const plat of this.platforms) {
      if (!plat.solid) continue;
      if (rectsOverlap(p, plat)) {
        if (p.vy >= 0 && p.y + p.h - p.vy * dt <= plat.y + 12) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.grounded = true;
          standingOn = plat;
        } else if (p.vy < 0 && p.y - p.vy * dt >= plat.y + plat.h - 12) {
          p.y = plat.y + plat.h;
          p.vy = 0;
        } else {
          // Side crush / penetration fallback
          if (plat.vy > 100 && plat.lethalWhileMoving) {
            this.killPlayer();
            return;
          }
          if (p.y + p.h / 2 < plat.y + plat.h / 2) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.grounded = true;
            standingOn = plat;
          } else {
            p.y = plat.y + plat.h;
            p.vy = 0;
          }
        }
      }
    }

    // Landing juice
    if (p.grounded && !wasGrounded) {
      const impact = Math.min(1.4, Math.max(0.35, preLandVy / 520));
      p.scaleX = 1 + 0.28 * impact;
      p.scaleY = 1 - 0.24 * impact;
      if (preLandVy > 150) {
        gameAudio.playLand(impact);
        this.spawnDustBurst(p.x + p.w / 2, p.y + p.h, 5 + Math.floor(impact * 3));
      }
    }

    // Step-triggered platforms & moving platform carry
    if (standingOn) {
      if (standingOn.stepTriggered && !standingOn.triggered) {
        standingOn.triggered = true;
        if (standingOn.kind === 'falling') {
          standingOn.falling = false;
          standingOn.fallTimer = standingOn.fallDelay;
          standingOn.active = true;
          gameAudio.playTrap('click');
        } else if (standingOn.kind === 'vanishing') {
          standingOn.vanishing = true;
          standingOn.vanishTimer = standingOn.vanishDelay;
          gameAudio.playTrap('click');
        } else if (standingOn.kind === 'moving' && standingOn.moveTo) {
          standingOn.active = true;
          gameAudio.playTrap('slide');
        }
      }
      // Carry horizontally on moving platforms
      if (standingOn.vx !== 0) {
        p.x += standingOn.vx * dt;
      }
      if (standingOn.vy !== 0) {
        p.y += standingOn.vy * dt;
      }
    }

    // Run cycle & running dust puffs
    if (p.grounded && Math.abs(p.vx) > 45) {
      p.runCycle += dt * 15;
      p.dustTimer -= dt;
      if (p.dustTimer <= 0) {
        p.dustTimer = 0.095;
        this.particles.push({
          x: p.x + p.w / 2 - p.facing * 6,
          y: p.y + p.h - 2,
          vx: -p.facing * (25 + Math.random() * 25),
          vy: -12 - Math.random() * 28,
          size: 3 + Math.random() * 3,
          color: this.level.palette.dust,
          alpha: 0.65,
          life: 0,
          maxLife: 0.24 + Math.random() * 0.14,
          gravity: 40,
          rotation: 0,
          vr: 0,
          shape: 'square',
        });
      }
    } else {
      p.dustTimer = 0;
    }
  }

  private updatePlatforms(dt: number): void {
    const p = this.player;
    for (const plat of this.platforms) {
      const prevX = plat.x;
      const prevY = plat.y;

      // Revealed hidden platforms fade in cleanly
      if (plat.visible && plat.fadeAlpha < 1 && !plat.vanishing) {
        plat.fadeAlpha = Math.min(1, plat.fadeAlpha + dt * 7);
      }

      // Falling slab countdown + rattle tell
      if (plat.kind === 'falling' && plat.active) {
        if (!plat.falling) {
          plat.fallTimer -= dt;
          plat.shakeOffset = Math.sin(this.renderTime * 75) * 2;
          if (plat.fallTimer <= 0) {
            plat.falling = true;
            plat.shakeOffset = 0;
            plat.vy = 110;
            this.spawnDustBurst(plat.x + plat.w / 2, plat.y + 4, 6);
          }
        } else {
          plat.vy += plat.fallGravity * dt;
          plat.y += plat.vy * dt;
          if (plat.y > WORLD_HEIGHT + 240) {
            plat.solid = false;
            plat.visible = false;
          }
        }
      }

      // Vanishing slab countdown
      if (plat.kind === 'vanishing' && plat.vanishing) {
        plat.vanishTimer -= dt;
        plat.shakeOffset = Math.sin(this.renderTime * 80) * 1.8;
        if (plat.vanishTimer <= 0) {
          plat.fadeAlpha = Math.max(0, plat.fadeAlpha - dt * 10);
          if (plat.fadeAlpha <= 0.18) {
            plat.solid = false;
          }
          if (plat.fadeAlpha <= 0) {
            plat.visible = false;
            plat.vanishing = false;
            this.spawnDustBurst(plat.x + plat.w / 2, plat.y + 8, 8);
          }
        }
      }

      // Moving platform / chasing wall / falling crusher
      if ((plat.kind === 'moving' || plat.kind === 'crusher') && plat.active && plat.moveTo && !plat.reachedTarget) {
        const dx = plat.moveTo.x - plat.x;
        const dy = plat.moveTo.y - plat.y;
        const dist = Math.hypot(dx, dy);
        const step = plat.moveSpeed * dt;

        if (dist <= step || plat.snap) {
          plat.x = plat.moveTo.x;
          plat.y = plat.moveTo.y;
          plat.reachedTarget = true;
          plat.active = false;
          if (plat.shakeOnStop) {
            this.addShake(plat.kind === 'crusher' ? 7 : 4, 0.16);
            gameAudio.playTrap('slam');
            this.spawnDustBurst(plat.x + plat.w / 2, plat.y + plat.h, 12);
          }
        } else {
          plat.x += (dx / dist) * step;
          plat.y += (dy / dist) * step;
        }
      }

      plat.vx = (plat.x - prevX) / dt;
      plat.vy = (plat.y - prevY) / dt;

      // Push player gently if a moving wall slides into them
      if (p.alive && plat.solid && (plat.vx !== 0 || plat.vy !== 0) && rectsOverlap(p, plat)) {
        if (plat.lethalWhileMoving && plat.vy > 120) {
          this.killPlayer();
          return;
        }
        if (plat.vx > 0) {
          p.x = plat.x + plat.w;
        } else if (plat.vx < 0) {
          p.x = plat.x - p.w;
        }
      }
    }
  }

  private updateSpikes(dt: number): void {
    for (const s of this.spikes) {
      // Keep attached spikes locked to their parent moving wall/platform
      if (s.attachToPlatformId) {
        const host = this.platforms.find((p) => p.id === s.attachToPlatformId);
        if (host) {
          s.baseX = host.x + s.offsetX;
          s.baseY = host.y + s.offsetY;
        }
      }

      if (s.extension !== s.targetExtension) {
        s.extension = moveToward(s.extension, s.targetExtension, s.extendSpeed * dt);
      }

      if (s.retractAfter > 0 && s.targetExtension === 1 && s.extension === 1) {
        s.extendedTimer += dt;
        if (s.extendedTimer >= s.retractAfter) {
          s.targetExtension = 0;
          s.extendedTimer = 0;
        }
      }

      // Compute visible rect according to direction & extension
      const dist = s.extendDistance * s.extension;
      if (s.dir === 'up') {
        s.x = s.baseX;
        s.y = s.baseY - dist;
      } else if (s.dir === 'down') {
        s.x = s.baseX;
        s.y = s.baseY - s.h + dist;
      } else if (s.dir === 'right') {
        s.x = s.baseX - s.w + dist;
        s.y = s.baseY;
      } else {
        s.x = s.baseX - dist;
        s.y = s.baseY;
      }
    }
  }

  private updateDoor(dt: number): void {
    const d = this.door;
    if (!d.moving) return;
    const dx = d.targetX - d.x;
    const dy = d.targetY - d.y;
    const dist = Math.hypot(dx, dy);
    const step = d.speed * dt;
    if (dist <= step) {
      d.x = d.targetX;
      d.y = d.targetY;
      d.moving = false;
      this.spawnDustBurst(d.x + d.w / 2, d.y + d.h, 8);
    } else {
      d.x += (dx / dist) * step;
      d.y += (dy / dist) * step;
    }
  }

  private updateTriggers(dt: number): void {
    for (const tr of this.triggers) {
      if (tr.pending) {
        tr.delayTimer -= dt;
        if (tr.delayTimer <= 0) {
          tr.pending = false;
          this.executeAction(tr.action);
        }
      }
    }
  }

  private checkTriggerOverlaps(): void {
    const p = this.player;
    for (const tr of this.triggers) {
      if (tr.fired && tr.once) continue;
      if (tr.requireTriggerId) {
        const req = this.triggers.find((other) => other.id === tr.requireTriggerId);
        if (!req || !req.fired) continue;
      }
      if (rectsOverlap(p, tr)) {
        if (!tr.once && tr.fired) {
          // Only re-fire non-once triggers when state actually changes (e.g., flip signs)
          if (tr.action.type === 'reverseControls' && this.reversed === tr.action.enabled) {
            continue;
          }
        }
        tr.fired = true;
        if (tr.delay > 0) {
          tr.pending = true;
          tr.delayTimer = tr.delay;
        } else {
          this.executeAction(tr.action);
        }
      }
    }
  }

  private executeAction(action: TriggerAction): void {
    switch (action.type) {
      case 'group': {
        for (const sub of action.actions) {
          this.executeAction(sub);
        }
        break;
      }
      case 'activatePlatform': {
        const plat = this.platforms.find((pl) => pl.id === action.platformId);
        if (!plat || plat.triggered) break;
        plat.triggered = true;
        plat.active = true;
        if (plat.kind === 'falling') {
          plat.fallTimer = plat.fallDelay;
          plat.falling = false;
        }
        gameAudio.playTrap(action.sound ?? 'click');
        break;
      }
      case 'revealPlatform': {
        const plat = this.platforms.find((pl) => pl.id === action.platformId);
        if (!plat || plat.visible) break;
        plat.visible = true;
        plat.solid = true;
        plat.fadeAlpha = 0.25;
        this.spawnDustBurst(plat.x + plat.w / 2, plat.y + plat.h / 2, 10);
        gameAudio.playTrap(action.sound ?? 'click');
        break;
      }
      case 'vanishPlatform': {
        const plat = this.platforms.find((pl) => pl.id === action.platformId);
        if (!plat || plat.vanishing || !plat.visible) break;
        plat.vanishing = true;
        plat.triggered = true;
        plat.vanishTimer = action.delay ?? plat.vanishDelay;
        gameAudio.playTrap(action.sound ?? 'click');
        break;
      }
      case 'extendSpike': {
        const sp = this.spikes.find((s) => s.id === action.spikeId);
        if (!sp) break;
        if (sp.targetExtension !== 1) {
          sp.targetExtension = 1;
          sp.extendedTimer = 0;
          gameAudio.playTrap(action.sound ?? 'spike');
        }
        break;
      }
      case 'retractSpike': {
        const sp = this.spikes.find((s) => s.id === action.spikeId);
        if (!sp) break;
        sp.targetExtension = 0;
        break;
      }
      case 'moveDoor': {
        this.door.targetX = action.x;
        this.door.targetY = action.y;
        this.door.speed = action.speed ?? 920;
        this.door.moving = true;
        this.door.shiftCount += 1;
        this.spawnDustBurst(this.door.x + this.door.w / 2, this.door.y + this.door.h, 8);
        gameAudio.playTrap(action.sound ?? 'slide');
        break;
      }
      case 'reverseControls': {
        if (this.reversed !== action.enabled) {
          this.reversed = action.enabled;
          this.cues.push({
            x: this.player.x + this.player.w / 2,
            y: this.player.y - 12,
            vy: -42,
            life: 0,
            maxLife: 0.72,
            kind: action.enabled ? 'reverse' : 'normal',
          });
          this.addShake(2.5, 0.08);
          gameAudio.playTrap(action.sound ?? 'flip');
          this.hudDirty = true;
        }
        break;
      }
      case 'shake': {
        this.addShake(action.intensity, action.duration);
        break;
      }
    }
  }

  private checkHazards(): void {
    const p = this.player;
    const killY = this.level.killY ?? WORLD_HEIGHT + 44;

    if (p.y > killY) {
      this.killPlayer();
      return;
    }

    // Forgiving spike hitbox checks (inset generously from visual tips and edges)
    for (const s of this.spikes) {
      if (s.extension < 0.45) continue;
      let hx = s.x;
      let hy = s.y;
      let hw = s.w;
      let hh = s.h;

      if (s.dir === 'up') {
        const visH = Math.max(0, s.baseY - s.y);
        hx = s.x + 8;
        hw = Math.max(4, s.w - 16);
        hy = s.y + 10;
        hh = Math.max(4, visH - 10);
      } else if (s.dir === 'down') {
        const visH = Math.max(0, s.y + s.h - s.baseY);
        hx = s.x + 8;
        hw = Math.max(4, s.w - 16);
        hy = s.baseY;
        hh = Math.max(4, visH - 10);
      } else if (s.dir === 'right') {
        const visW = Math.max(0, s.x + s.w - s.baseX);
        hx = s.baseX;
        hw = Math.max(4, visW - 8);
        hy = s.y + 8;
        hh = Math.max(4, s.h - 16);
      } else {
        const visW = Math.max(0, s.baseX - s.x);
        hx = s.x + 8;
        hw = Math.max(4, visW - 8);
        hy = s.y + 8;
        hh = Math.max(4, s.h - 16);
      }

      if (rectsOverlap(p, { x: hx, y: hy, w: hw, h: hh })) {
        this.killPlayer();
        return;
      }
    }
  }

  private killPlayer(): void {
    const p = this.player;
    if (!p.alive || p.won) return;
    p.alive = false;
    p.deathTimer = 0;
    this.deathsThisRun += 1;
    this.deathsThisPoint += 1;
    this.deathsThisLevel += 1;
    this.freezeTimer = FREEZE_DURATION;
    this.flashAlpha = 0.24;
    this.addShake(11, 0.26);
    gameAudio.playDeath();

    // Burst into crisp square pixel blocks!
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    for (let i = 0; i < 26; i++) {
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.35;
      const speed = 120 + Math.random() * 340;
      const size = 4 + Math.random() * 7;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        size,
        color: i % 5 === 0 ? this.level.palette.danger : this.level.palette.player,
        alpha: 1,
        life: 0,
        maxLife: 0.38 + Math.random() * 0.34,
        gravity: 980,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 14,
        shape: 'square',
      });
    }
    this.hudDirty = true;
    this.emitHud();
  }

  private triggerLevelWin(): void {
    const p = this.player;
    if (p.won || !p.alive) return;
    p.won = true;
    p.winTimer = 0;
    p.vx = 0;
    p.vy = 0;

    const isCampaign = this.worldId === 'campaign';
    const pointCount = isCampaign ? WORLD_POINTS.length : LEVELS.length;
    const isLastSubLevel = isCampaign
      ? this.subLevelIndex >= WORLD_POINTS[this.pointIndex].levels.length - 1
      : true;

    // Record best deaths & unlock next game point when all 5 sub-levels are cleared
    if (isLastSubLevel) {
      if (isCampaign) {
        const prevBest = this.progress.pointBestDeaths[this.pointIndex];
        const nextBestDeaths = {
          ...this.progress.pointBestDeaths,
          [this.pointIndex]:
            prevBest === undefined ? this.deathsThisPoint : Math.min(prevBest, this.deathsThisPoint),
        };
        const completedSet = new Set(this.progress.completedPoints);
        completedSet.add(this.pointIndex);
        const pointUnlockedCount = Math.min(
          pointCount,
          Math.max(this.progress.pointUnlockedCount, this.pointIndex + 2)
        );

        this.progress = {
          ...this.progress,
          pointUnlockedCount,
          completedPoints: Array.from(completedSet).sort((a, b) => a - b),
          pointBestDeaths: nextBestDeaths,
        };
      } else {
        const prevBest = this.progress.bestDeaths[this.pointIndex];
        const nextBestDeaths = {
          ...this.progress.bestDeaths,
          [this.pointIndex]:
            prevBest === undefined ? this.deathsThisLevel : Math.min(prevBest, this.deathsThisLevel),
        };
        const completedSet = new Set(this.progress.completedLevels);
        completedSet.add(this.pointIndex);
        const unlockedCount = Math.min(
          pointCount,
          Math.max(this.progress.unlockedCount, this.pointIndex + 2)
        );

        this.progress = {
          ...this.progress,
          unlockedCount,
          completedLevels: Array.from(completedSet).sort((a, b) => a - b),
          bestDeaths: nextBestDeaths,
        };
      }
      saveProgress(this.progress);
    }

    const cx = this.door.x + this.door.w / 2;
    const cy = this.door.y + this.door.h / 2;
    for (let i = 0; i < 18; i++) {
      const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const speed = 90 + Math.random() * 200;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 4,
        color: i % 2 === 0 ? this.level.palette.doorGlow : this.level.palette.doorInner,
        alpha: 1,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.2,
        gravity: 340,
        rotation: 0,
        vr: 6,
        shape: 'square',
      });
    }

    if (isLastSubLevel && this.pointIndex === pointCount - 1) {
      gameAudio.playVictory();
    } else {
      gameAudio.playLevelComplete();
    }
    this.hudDirty = true;
  }

  private advanceAfterLevelComplete(): void {
    const isCampaign = this.worldId === 'campaign';
    if (isCampaign) {
      const point = WORLD_POINTS[this.pointIndex];
      if (this.subLevelIndex < point.levels.length - 1) {
        // Move to the next sub-level inside this game point (next box turns dark black!)
        this.loadLevel(this.pointIndex, this.subLevelIndex + 1, false);
        this.spawnDustBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h, 8);
        this.hudDirty = true;
        this.emitHud();
        return;
      }

      if (this.pointIndex >= WORLD_POINTS.length - 1) {
        const pointBestRunDeaths =
          this.progress.pointBestRunDeaths === null
            ? this.deathsThisRun
            : Math.min(this.progress.pointBestRunDeaths, this.deathsThisRun);
        const pointBestRunTime =
          this.progress.pointBestRunTime === null
            ? this.elapsedSeconds
            : Math.min(this.progress.pointBestRunTime, this.elapsedSeconds);
        this.progress = {
          ...this.progress,
          pointBestRunDeaths,
          pointBestRunTime,
        };
        saveProgress(this.progress);
        this.screen = 'VICTORY';
      } else {
        this.screen = 'POINT_CLEAR';
      }
      this.clearInputs();
      this.hudDirty = true;
      this.emitHud();
      return;
    }

    // Classic 8-level sequential flow
    if (this.pointIndex >= LEVELS.length - 1) {
      const bestRunDeaths =
        this.progress.bestRunDeaths === null
          ? this.deathsThisRun
          : Math.min(this.progress.bestRunDeaths, this.deathsThisRun);
      const bestRunTime =
        this.progress.bestRunTime === null
          ? this.elapsedSeconds
          : Math.min(this.progress.bestRunTime, this.elapsedSeconds);
      this.progress = {
        ...this.progress,
        bestRunDeaths,
        bestRunTime,
      };
      saveProgress(this.progress);
      this.screen = 'VICTORY';
      this.clearInputs();
      this.hudDirty = true;
      this.emitHud();
    } else {
      this.loadLevel(this.pointIndex + 1, 0, false);
      this.spawnDustBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h, 8);
      this.hudDirty = true;
      this.emitHud();
    }
  }

  private spawnDustBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2,
        vx: (Math.random() - 0.5) * 140,
        vy: -25 - Math.random() * 85,
        size: 3 + Math.random() * 4,
        color: this.level.palette.dust,
        alpha: 0.72,
        life: 0,
        maxLife: 0.24 + Math.random() * 0.2,
        gravity: 220,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 6,
        shape: 'square',
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rotation += pt.vr * dt;
      pt.alpha = 1 - pt.life / pt.maxLife;
    }
  }

  private updateCues(dt: number): void {
    for (let i = this.cues.length - 1; i >= 0; i--) {
      const c = this.cues[i];
      c.life += dt;
      c.y += c.vy * dt;
      if (c.life >= c.maxLife) {
        this.cues.splice(i, 1);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Rendering (Crisp minimalist flat geometry with warm architectural depth)
  // --------------------------------------------------------------------------

  private render(): void {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = this.canvas.width / dpr;
    const height = this.canvas.height / dpr;
    const pal = this.level.palette;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Outer letterbox matches deep platform silhouette harmoniously
    ctx.fillStyle = pal.platform;
    ctx.fillRect(0, 0, width, height);

    // World viewport transform with camera shake
    ctx.translate(
      this.viewportOffsetX + this.shakeX * this.viewportScale,
      this.viewportOffsetY + this.shakeY * this.viewportScale
    );
    ctx.scale(this.viewportScale, this.viewportScale);

    // Clip cleanly to world frame
    ctx.beginPath();
    ctx.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.clip();

    // 1. Warm muted background & subtle architectural bands
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.drawBackdrop(ctx);

    // 2. Spikes (drawn behind platform tops so hidden spikes emerge seamlessly with zero pre-trigger tell)
    for (const s of this.spikes) {
      this.drawSpike(ctx, s);
    }

    // 4. Goal door
    this.drawDoor(ctx);

    // 5. Platforms & walls
    for (const plat of this.platforms) {
      if (!plat.visible) continue;
      this.drawPlatform(ctx, plat);
    }

    // 6. Player silhouette
    if (this.player.alive) {
      this.drawPlayer(ctx);
    }

    // 7. Particles & floating control-flip cues
    this.drawParticles(ctx);
    this.drawCues(ctx);

    // 8. Brief impact flash on death
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 245, 235, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }

    // 9. Subtle warm fade on level entry
    if (this.levelIntroAlpha > 0) {
      ctx.fillStyle = pal.bg;
      ctx.globalAlpha = this.levelIntroAlpha;
      ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      ctx.globalAlpha = 1;
    }

    // 10. Crisp vignette edge when controls are reversed (fair unmistakable feedback)
    if (this.reversed && this.screen === 'PLAYING') {
      ctx.strokeStyle = pal.accent;
      ctx.globalAlpha = 0.28 + Math.sin(this.renderTime * 5) * 0.08;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, WORLD_WIDTH - 8, WORLD_HEIGHT - 8);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    const pal = this.level.palette;

    // Subtle geometric angled daylight band for atmospheric depth
    ctx.fillStyle = pal.bgPattern;
    ctx.beginPath();
    ctx.moveTo(120, 0);
    ctx.lineTo(310, 0);
    ctx.lineTo(190, WORLD_HEIGHT);
    ctx.lineTo(0, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(560, 0);
    ctx.lineTo(670, 0);
    ctx.lineTo(540, WORLD_HEIGHT);
    ctx.lineTo(430, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Very quiet vertical architectural seam lines (subtle retro print texture)
    ctx.strokeStyle = pal.platform;
    ctx.globalAlpha = 0.045;
    ctx.lineWidth = 1;
    for (let x = 80; x < WORLD_WIDTH; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_HEIGHT);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  private drawPlatform(ctx: CanvasRenderingContext2D, plat: RuntimePlatform): void {
    const pal = this.level.palette;
    const x = plat.x + plat.shakeOffset;
    const y = plat.y;

    ctx.save();
    ctx.globalAlpha = plat.fadeAlpha;

    // Every platform, trap slab, crusher, and wall renders identically until triggered
    ctx.fillStyle = pal.platform;
    ctx.fillRect(x, y, plat.w, plat.h);

    // Subtle crisp top bevel highlight on walkable floor/platform blocks only (never on ceiling crushers or tall walls)
    if (plat.kind !== 'wall' && plat.h < 300 && (plat.kind !== 'crusher' || plat.reachedTarget)) {
      ctx.fillStyle = pal.platformTop;
      ctx.fillRect(x, y, plat.w, Math.min(6, plat.h));
    }

    ctx.restore();
  }

  private drawSpike(ctx: CanvasRenderingContext2D, s: RuntimeSpike): void {
    const pal = this.level.palette;

    // Subtle recessed slot slit when hidden spike has been revealed
    if (s.hidden && s.extension > 0.05) {
      ctx.fillStyle = pal.platform;
      if (s.dir === 'up') {
        ctx.fillRect(s.baseX, s.baseY - 2, s.w, 4);
      }
    }

    if (s.extension <= 0.02) return;

    ctx.save();
    ctx.fillStyle = pal.spike;

    if (s.dir === 'up' || s.dir === 'down') {
      const count = Math.max(1, Math.round(s.w / 18));
      const toothW = s.w / count;
      for (let i = 0; i < count; i++) {
        const tx = s.x + i * toothW;
        ctx.beginPath();
        if (s.dir === 'up') {
          ctx.moveTo(tx, s.y + s.h);
          ctx.lineTo(tx + toothW / 2, s.y);
          ctx.lineTo(tx + toothW, s.y + s.h);
        } else {
          ctx.moveTo(tx, s.y);
          ctx.lineTo(tx + toothW / 2, s.y + s.h);
          ctx.lineTo(tx + toothW, s.y);
        }
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const count = Math.max(1, Math.round(s.h / 18));
      const toothH = s.h / count;
      for (let i = 0; i < count; i++) {
        const ty = s.y + i * toothH;
        ctx.beginPath();
        if (s.dir === 'right') {
          ctx.moveTo(s.x, ty);
          ctx.lineTo(s.x + s.w, ty + toothH / 2);
          ctx.lineTo(s.x, ty + toothH);
        } else {
          ctx.moveTo(s.x + s.w, ty);
          ctx.lineTo(s.x, ty + toothH / 2);
          ctx.lineTo(s.x + s.w, ty + toothH);
        }
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawDoor(ctx: CanvasRenderingContext2D): void {
    const pal = this.level.palette;
    const d = this.door;
    const archR = d.w / 2;

    ctx.save();

    // Soft inviting glow behind open door
    const pulse = 0.08 + Math.sin(this.renderTime * 3.5) * 0.03;
    ctx.fillStyle = pal.doorGlow;
    ctx.globalAlpha = pulse + d.openProgress * 0.28;
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + d.h / 2, d.w * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Outer dark arch frame
    ctx.fillStyle = pal.doorOuter;
    ctx.beginPath();
    ctx.moveTo(d.x - 4, d.y + d.h);
    ctx.lineTo(d.x - 4, d.y + archR);
    ctx.arc(d.x + archR, d.y + archR, archR + 4, Math.PI, 0, false);
    ctx.lineTo(d.x + d.w + 4, d.y + d.h);
    ctx.closePath();
    ctx.fill();

    // Inner bright doorway void when swinging open
    ctx.fillStyle = d.openProgress > 0.05 ? pal.doorGlow : pal.doorInner;
    ctx.beginPath();
    ctx.moveTo(d.x + 2, d.y + d.h);
    ctx.lineTo(d.x + 2, d.y + archR + 2);
    ctx.arc(d.x + archR, d.y + archR + 2, archR - 2, Math.PI, 0, false);
    ctx.lineTo(d.x + d.w - 2, d.y + d.h);
    ctx.closePath();
    ctx.fill();

    // Wooden door panel swinging slightly inward as player wins
    const panelW = Math.max(4, (d.w - 4) * (1 - d.openProgress * 0.85));
    ctx.fillStyle = pal.doorInner;
    ctx.fillRect(d.x + 2, d.y + archR + 2, panelW, d.h - archR - 2);

    // Subtle brass doorknob
    if (panelW > 12) {
      ctx.fillStyle = pal.doorOuter;
      ctx.beginPath();
      ctx.arc(d.x + panelW - 7, d.y + d.h * 0.56, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D): void {
    const p = this.player;
    const pal = this.level.palette;
    const footX = p.x + p.w / 2;
    const footY = p.y + p.h;

    ctx.save();
    ctx.translate(footX, footY);
    ctx.scale(p.scaleX, p.scaleY);

    // Tiny animated silhouette legs while running on ground
    const running = p.grounded && Math.abs(p.vx) > 40;
    const stride = running ? Math.sin(p.runCycle) * 4.5 : 0;
    ctx.fillStyle = pal.player;
    ctx.fillRect(-7 + stride, -7, 5, 7);
    ctx.fillRect(2 - stride, -7, 5, 7);

    // Crisp dark rounded body silhouette
    ctx.beginPath();
    ctx.roundRect(-p.w / 2, -p.h, p.w, p.h - 4, 5);
    ctx.fill();

    // Expressive minimal eyes looking in facing direction
    const eyeY = -p.h + 11;
    const eyeOffsetX = p.facing * 3.5;
    const blinking = p.blinkTimer < 0;
    ctx.fillStyle = pal.playerEye;

    if (blinking) {
      ctx.fillRect(eyeOffsetX - 5.5, eyeY + 1.5, 4, 1.5);
      ctx.fillRect(eyeOffsetX + 1.5, eyeY + 1.5, 4, 1.5);
    } else {
      const eyeH = this.reversed ? 5.5 : 4.5;
      ctx.fillRect(eyeOffsetX - 5.5, eyeY, 3.5, eyeH);
      ctx.fillRect(eyeOffsetX + 1.5, eyeY, 3.5, eyeH);
    }

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.alpha);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'square') {
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawCues(ctx: CanvasRenderingContext2D): void {
    const pal = this.level.palette;
    for (const c of this.cues) {
      const alpha = Math.max(0, 1 - c.life / c.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.strokeStyle = c.kind === 'reverse' ? pal.danger : pal.platform;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Clean swap arrows icon
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(10, -4);
      ctx.moveTo(5, -8);
      ctx.lineTo(10, -4);
      ctx.lineTo(5, 0);
      ctx.moveTo(10, 4);
      ctx.lineTo(-10, 4);
      ctx.moveTo(-5, 0);
      ctx.lineTo(-10, 4);
      ctx.lineTo(-5, 8);
      ctx.stroke();
      ctx.restore();
    }
  }
}
