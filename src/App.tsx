import {
  ArrowLeftRight,
  ArrowRight,
  Map as MapIcon,
  RotateCcw,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameCanvas } from './components/GameCanvas';
import { WorldMap } from './components/WorldMap';
import { useGameEngine } from './hooks/useGameEngine';

function formatTime(seconds: number): string {
  const total = Math.max(0, seconds);
  const mins = Math.floor(total / 60);
  const secs = Math.floor(total % 60);
  const tenths = Math.floor((total - Math.floor(total)) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export default function App() {
  const {
    canvasRef,
    hud,
    setInput,
    clearInputs,
    startNewGame,
    openMap,
    switchWorld,
    selectPoint,
    nextPoint,
    restartLevel,
    toggleMute,
  } = useGameEngine();

  const pal = hud.palette;
  const isPlaying = hud.screen === 'PLAYING';
  const isCampaign = hud.worldId === 'campaign';
  const activeBestRunDeaths = isCampaign ? hud.pointBestRunDeaths : hud.bestRunDeaths;
  const activeBestRunTime = isCampaign ? hud.pointBestRunTime : hud.bestRunTime;
  const totalSubBoxes = isCampaign ? hud.subLevelCount : 0;

  return (
    <main
      className="relative h-screen w-screen overflow-hidden"
      style={{ backgroundColor: pal.platform }}
    >
      {/* Full-viewport decoupled HTML5 Canvas */}
      <GameCanvas
        canvasRef={canvasRef}
        isPlaying={isPlaying}
        reversed={hud.reversed}
        palette={pal}
        onInput={setInput}
        onClearInputs={clearInputs}
        onRestart={restartLevel}
        onMenu={() => openMap()}
      />

      {/* Minimal In-Game HUD */}
      {isPlaying && (
        <header
          className="pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-col items-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6"
          style={{ color: pal.hudText }}
        >
          <div className="flex w-full items-center justify-between gap-3">
            {/* Top-left: Game Point / Level counter */}
            <div
              className="flex items-baseline gap-2.5 rounded-lg px-3 py-1.5 backdrop-blur-xs"
              style={{ backgroundColor: pal.hudSurface }}
            >
              <span className="font-mono text-xs font-bold tracking-wider tabular-nums whitespace-nowrap shrink-0 sm:text-sm">
                {isCampaign
                  ? `POINT ${hud.pointIndex + 1}/${hud.pointCount}`
                  : `LEVEL ${hud.pointIndex + 1}/${hud.pointCount}`}
              </span>
              <span className="hidden text-xs font-semibold opacity-65 whitespace-nowrap sm:inline">
                {hud.pointTitle}
              </span>
            </div>

            {/* Top-center: Five boxes showing the 5 levels inside the current game point */}
            {isCampaign && (
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-2 backdrop-blur-xs"
                style={{ backgroundColor: pal.hudSurface }}
                aria-label={`Level ${hud.subLevelIndex + 1} of ${totalSubBoxes}`}
              >
                {Array.from({ length: totalSubBoxes }, (_, idx) => {
                  const filled = idx <= hud.subLevelIndex;
                  return (
                    <span
                      key={idx}
                      aria-hidden="true"
                      className="block h-3.5 w-3.5 transition-colors duration-150 sm:h-4 sm:w-4"
                      style={{
                        backgroundColor: filled ? '#111111' : 'transparent',
                        border: '2px solid #111111',
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* Top-right: Death count & functional action controls */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <div
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums backdrop-blur-xs sm:text-sm"
                style={{ backgroundColor: pal.hudSurface }}
                aria-label={`${hud.deathsThisRun} deaths`}
              >
                <Skull className="h-4 w-4 opacity-80" aria-hidden="true" />
                <span>{hud.deathsThisRun}</span>
              </div>

              <button
                type="button"
                onClick={restartLevel}
                aria-label="Restart level (R)"
                title="Restart (R)"
                style={{ backgroundColor: pal.hudSurface, color: pal.hudText }}
                className="flex h-10 w-10 items-center justify-center rounded-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                title={hud.muted ? 'Unmute' : 'Mute'}
                style={{ backgroundColor: pal.hudSurface, color: pal.hudText }}
                className="flex h-10 w-10 items-center justify-center rounded-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => openMap()}
                aria-label="Open world map"
                title="World Map (Esc)"
                style={{ backgroundColor: pal.hudSurface, color: pal.hudText }}
                className="flex h-10 w-10 items-center justify-center rounded-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              >
                <MapIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Non-overlapping reversed-controls cue right beneath the top bar once triggered */}
          {hud.reversed && (
            <div
              role="status"
              className="animate-reverse-pulse mt-2 flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold tracking-wide shadow-sm whitespace-nowrap"
              style={{
                backgroundColor: pal.danger,
                color: '#fff8f6',
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Controls Reversed</span>
            </div>
          )}
        </header>
      )}

      {/* Interactive World Map Screen (opens directly on load) */}
      {hud.screen === 'WORLD_MAP' && (
        <WorldMap
          hud={hud}
          onSelectWorld={switchWorld}
          onPlayPoint={selectPoint}
          onToggleMute={toggleMute}
        />
      )}

      {/* Point Clear Overlay (after finishing all 5 levels inside a Game Point) */}
      {hud.screen === 'POINT_CLEAR' && (
        <section
          aria-label="Game point cleared"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'rgba(20, 17, 15, 0.45)' }}
        >
          <div
            className="animate-subtle-pop flex w-full max-w-sm flex-col items-center rounded-2xl p-7 shadow-2xl sm:p-8"
            style={{ backgroundColor: pal.bg, color: pal.hudText }}
          >
            <span className="font-mono text-xs font-bold opacity-60 tabular-nums">
              POINT {hud.pointIndex + 1}/{hud.pointCount}
            </span>
            <h2 className="mt-1 text-center text-3xl font-extrabold tracking-tight text-balance">
              {hud.pointTitle} Cleared
            </h2>

            {/* All 5 boxes filled solid dark black */}
            <div className="mt-5 flex items-center gap-2.5" aria-label="5 of 5 levels cleared">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="block h-4 w-4"
                  style={{
                    backgroundColor: '#111111',
                    border: '2px solid #111111',
                  }}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs font-bold opacity-75 tabular-nums">
              <Skull className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hud.deathsThisPoint} deaths this point</span>
            </div>

            <div className="mt-6 flex w-full items-center gap-2.5">
              <button
                type="button"
                onClick={nextPoint}
                style={{ backgroundColor: pal.platform, color: pal.bg }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Point {hud.pointIndex + 2}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openMap('campaign')}
                style={{ backgroundColor: pal.bgPattern, color: pal.hudText }}
                className="flex h-12 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <MapIcon className="h-4 w-4" aria-hidden="true" />
                <span>Map</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Victory Overlay */}
      {hud.screen === 'VICTORY' && (
        <section
          aria-label="Victory screen"
          className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'rgba(20, 17, 15, 0.48)' }}
        >
          <div
            className="animate-subtle-pop flex w-full max-w-sm flex-col items-center rounded-2xl p-7 shadow-2xl sm:p-8"
            style={{
              backgroundColor: pal.bg,
              color: pal.hudText,
            }}
          >
            <h2 className="text-center text-4xl font-extrabold tracking-tight text-balance">
              All Clear
            </h2>
            <p className="mt-1.5 text-center text-sm font-semibold opacity-70">
              {isCampaign
                ? 'You cleared all 10 game points.'
                : 'You survived every classic trap door.'}
            </p>

            <div
              className="mt-6 grid w-full grid-cols-2 divide-x border-y py-4"
              style={{ borderColor: 'rgba(28, 24, 20, 0.14)' }}
            >
              <div className="flex flex-col items-center px-3">
                <span className="text-xs font-semibold opacity-65">Deaths</span>
                <span className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-bold tabular-nums">
                  <Skull className="h-5 w-5 opacity-75" aria-hidden="true" />
                  {hud.deathsThisRun}
                </span>
              </div>
              <div className="flex flex-col items-center px-3">
                <span className="text-xs font-semibold opacity-65">Time</span>
                <span className="mt-1 font-mono text-2xl font-bold tabular-nums">
                  {formatTime(hud.elapsedSeconds)}
                </span>
              </div>
            </div>

            {(activeBestRunDeaths !== null || activeBestRunTime !== null) && (
              <div className="mt-3 flex items-center gap-2 font-mono text-xs opacity-65 tabular-nums">
                <span>Best: {activeBestRunDeaths ?? hud.deathsThisRun} deaths</span>
                <span aria-hidden="true">·</span>
                <span>{formatTime(activeBestRunTime ?? hud.elapsedSeconds)}</span>
              </div>
            )}

            <div className="mt-6 flex w-full items-center gap-2.5">
              <button
                type="button"
                onClick={() => startNewGame(hud.worldId)}
                style={{
                  backgroundColor: pal.platform,
                  color: pal.bg,
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => openMap(hud.worldId)}
                style={{
                  backgroundColor: pal.bgPattern,
                  color: pal.hudText,
                }}
                className="flex h-12 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <MapIcon className="h-4 w-4" aria-hidden="true" />
                <span>Map</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
