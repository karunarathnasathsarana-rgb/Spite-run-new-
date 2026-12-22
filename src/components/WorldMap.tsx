import { useEffect, useMemo, useState } from 'react';
import { Play, Skull, Volume2, VolumeX } from 'lucide-react';
import { CLASSIC_MAP_POSITIONS, LEVELS } from '../game/levels';
import { WORLD_POINTS } from '../game/worldPoints';
import type { HudSnapshot, LevelPalette, WorldId } from '../game/types';

interface WorldMapProps {
  hud: HudSnapshot;
  onSelectWorld: (worldId: WorldId) => void;
  onPlayPoint: (pointIndex: number, worldId: WorldId) => void;
  onToggleMute: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface MapEntry {
  id: number;
  title: string;
  subtitle: string;
  palette: LevelPalette;
  pos: Point;
  subCount: number;
}

function buildSegmentPath(a: Point, b: Point): string {
  const dx = b.x - a.x;
  const cx1 = a.x + dx * 0.45;
  const cy1 = a.y;
  const cx2 = b.x - dx * 0.45;
  const cy2 = b.y;
  return `M ${a.x} ${a.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${b.x} ${b.y}`;
}

export function WorldMap({ hud, onSelectWorld, onPlayPoint, onToggleMute }: WorldMapProps) {
  const worldId = hud.worldId;
  const isCampaign = worldId === 'campaign';

  const entries: MapEntry[] = useMemo(() => {
    if (isCampaign) {
      return WORLD_POINTS.map((pt) => ({
        id: pt.id,
        title: pt.title,
        subtitle: pt.subtitle,
        palette: pt.palette,
        pos: pt.mapPos,
        subCount: pt.levels.length,
      }));
    }
    return LEVELS.map((lvl, idx) => ({
      id: lvl.id,
      title: lvl.title,
      subtitle: lvl.subtitle,
      palette: lvl.palette,
      pos: CLASSIC_MAP_POSITIONS[idx] ?? { x: 100 + idx * 90, y: idx % 2 === 0 ? 220 : 140 },
      subCount: 1,
    }));
  }, [isCampaign]);

  const unlockedCount = isCampaign ? hud.pointUnlockedCount : hud.unlockedCount;
  const completedItems = isCampaign ? hud.completedPoints : hud.completedLevels;
  const bestDeaths = isCampaign ? hud.pointBestDeaths : hud.bestDeaths;

  const defaultSelected = Math.min(entries.length - 1, Math.max(0, unlockedCount - 1));
  const [selectedIndex, setSelectedIndex] = useState(defaultSelected);

  useEffect(() => {
    const nextDefault =
      hud.pointIndex < unlockedCount ? hud.pointIndex : defaultSelected;
    setSelectedIndex(nextDefault);
  }, [worldId, hud.pointIndex, unlockedCount, defaultSelected]);

  const selectedEntry = entries[selectedIndex] ?? entries[0];
  const pal = selectedEntry.palette;
  const markerPos = selectedEntry.pos;
  const isFinalCompleted = completedItems.includes(entries.length - 1);

  const handleNodeClick = (idx: number) => {
    if (idx >= unlockedCount) return;
    setSelectedIndex(idx);
    onPlayPoint(idx, worldId);
  };

  return (
    <section
      aria-label="World map"
      className="fixed inset-0 z-20 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'rgba(22, 19, 16, 0.56)' }}
    >
      <div
        className="animate-subtle-pop flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        style={{ backgroundColor: pal.bg, color: pal.hudText }}
      >
        {/* Top bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 sm:py-4"
          style={{ borderColor: 'rgba(28, 24, 20, 0.12)' }}
        >
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
              False Floor
            </h1>
            <p className="font-mono text-xs opacity-65 tabular-nums whitespace-nowrap">
              {completedItems.length}/{entries.length} {isCampaign ? 'points cleared' : 'levels cleared'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* World switcher */}
            <div
              className="flex items-center gap-1 rounded-lg p-1"
              style={{ backgroundColor: pal.bgPattern }}
              role="tablist"
              aria-label="Level packs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isCampaign}
                onClick={() => onSelectWorld('campaign')}
                style={
                  isCampaign
                    ? { backgroundColor: pal.platform, color: pal.bg }
                    : { color: pal.hudText }
                }
                className="rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                10 Points
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isCampaign}
                onClick={() => onSelectWorld('classic')}
                style={
                  !isCampaign
                    ? { backgroundColor: pal.platform, color: pal.bg }
                    : { color: pal.hudText }
                }
                className="rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                Classic (8)
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              style={{ backgroundColor: pal.bgPattern, color: pal.hudText }}
              className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform hover:scale-105 active:scale-95 shrink-0"
            >
              {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Interactive Illustrated SVG Map */}
        <div className="relative w-full overflow-hidden px-3 py-3 sm:px-6 sm:py-4">
          <div
            className="relative aspect-[20/9] w-full overflow-hidden rounded-xl border"
            style={{
              backgroundColor: pal.bgPattern,
              borderColor: 'rgba(28, 24, 20, 0.12)',
            }}
          >
            <svg
              viewBox="0 0 800 360"
              className="h-full w-full"
              role="img"
              aria-label={isCampaign ? 'Ten game point trail map' : 'Eight level classic trail map'}
            >
              {/* Soft flat topographic terrain blocks */}
              <path
                d="M 0 265 Q 140 205, 290 250 T 580 235 T 800 185 L 800 360 L 0 360 Z"
                fill={pal.bg}
                opacity="0.58"
              />
              <path
                d="M 0 315 Q 180 278, 370 302 T 800 268 L 800 360 L 0 360 Z"
                fill={pal.platform}
                opacity="0.06"
              />
              <path
                d="M 40 0 L 240 0 L 140 165 L 0 120 L 0 0 Z"
                fill={pal.bg}
                opacity="0.32"
              />
              <path
                d="M 470 0 L 760 0 L 670 110 L 520 75 Z"
                fill={pal.bg}
                opacity="0.28"
              />

              {/* Subtle architectural landmark blocks */}
              <rect x="44" y="286" width="84" height="44" rx="4" fill={pal.platform} opacity="0.06" />
              <rect x="196" y="294" width="76" height="42" rx="4" fill={pal.platform} opacity="0.05" />
              <rect x="344" y="264" width="86" height="44" rx="4" fill={pal.platform} opacity="0.06" />
              <rect x="502" y="276" width="82" height="42" rx="4" fill={pal.platform} opacity="0.05" />
              <rect x="646" y="252" width="90" height="50" rx="4" fill={pal.platform} opacity="0.06" />

              {/* Quiet grid dots */}
              {[100, 200, 300, 400, 500, 600, 700].map((gx) =>
                [80, 160, 240, 320].map((gy) => (
                  <circle
                    key={`${gx}-${gy}`}
                    cx={gx}
                    cy={gy}
                    r="1.5"
                    fill={pal.platform}
                    opacity="0.09"
                  />
                ))
              )}

              {/* Trail segments connecting each game point */}
              {entries.slice(0, -1).map((entry, idx) => {
                const next = entries[idx + 1];
                const d = buildSegmentPath(entry.pos, next.pos);
                const cleared = completedItems.includes(idx);
                return (
                  <path
                    key={`seg-${idx}`}
                    d={d}
                    fill="none"
                    stroke={pal.platform}
                    strokeWidth={cleared ? 4.5 : 3}
                    strokeDasharray={cleared ? undefined : '6 8'}
                    strokeLinecap="round"
                    opacity={cleared ? 0.72 : 0.28}
                  />
                );
              })}

              {/* Small arched exit door landmark standing by the final point */}
              {(() => {
                const last = entries[entries.length - 1].pos;
                return (
                  <g transform={`translate(${last.x + 26}, ${last.y - 30})`} opacity={isFinalCompleted ? 1 : 0.55}>
                    <path
                      d="M 0 28 L 0 10 A 9 9 0 0 1 18 10 L 18 28 Z"
                      fill={pal.doorOuter}
                    />
                    <path
                      d="M 3 28 L 3 11 A 6 6 0 0 1 15 11 L 15 28 Z"
                      fill={isFinalCompleted ? pal.doorGlow : pal.doorInner}
                    />
                  </g>
                );
              })()}

              {/* Interactive Game Point Nodes */}
              {entries.map((entry, idx) => {
                const pt = entry.pos;
                const unlocked = idx < unlockedCount;
                const completed = completedItems.includes(idx);
                const isSelected = idx === selectedIndex;
                const best = bestDeaths[idx];
                const radius = isCampaign ? 19 : 22;

                return (
                  <g
                    key={`${worldId}-${entry.id}`}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    onClick={() => handleNodeClick(idx)}
                    onMouseEnter={() => {
                      if (unlocked) setSelectedIndex(idx);
                    }}
                    onFocus={() => {
                      if (unlocked) setSelectedIndex(idx);
                    }}
                    role="button"
                    tabIndex={unlocked ? 0 : -1}
                    aria-label={
                      unlocked
                        ? `${isCampaign ? 'Point' : 'Level'} ${entry.id}: ${entry.title}${completed ? `, best ${best ?? 0} deaths` : ''}`
                        : `${isCampaign ? 'Point' : 'Level'} ${entry.id} locked`
                    }
                    onKeyDown={(e) => {
                      if (unlocked && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleNodeClick(idx);
                      }
                    }}
                    style={{ cursor: unlocked ? 'pointer' : 'not-allowed', outline: 'none' }}
                  >
                    {/* Ground shadow */}
                    <ellipse cx="0" cy={radius - 2} rx={radius - 3} ry="4.5" fill={pal.platform} opacity="0.16" />

                    {/* Highlight ring on currently selected point */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r={radius + 6.5}
                        fill="none"
                        stroke={pal.accent}
                        strokeWidth="3"
                        opacity="0.9"
                      />
                    )}

                    {/* Main pin */}
                    <circle
                      cx="0"
                      cy="0"
                      r={radius}
                      fill={completed ? pal.platform : unlocked ? pal.bg : pal.platform}
                      fillOpacity={unlocked ? 1 : 0.16}
                      stroke={pal.platform}
                      strokeOpacity={unlocked ? 1 : 0.25}
                      strokeWidth={isSelected ? 3 : 2.25}
                    />

                    {/* Point number or lock icon */}
                    {unlocked ? (
                      <text
                        x="0"
                        y="5.5"
                        textAnchor="middle"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize={isCampaign ? '14' : '16'}
                        fontWeight="700"
                        fill={completed ? pal.bg : pal.platform}
                      >
                        {entry.id}
                      </text>
                    ) : (
                      <g transform="translate(-6.5, -6.5) scale(0.92)" opacity="0.55">
                        <rect x="2" y="6" width="10" height="8" rx="1.5" fill={pal.platform} />
                        <path
                          d="M 4 6 V 4 A 3 3 0 0 1 10 4 V 6"
                          fill="none"
                          stroke={pal.platform}
                          strokeWidth="1.8"
                        />
                      </g>
                    )}

                    {/* Completed checkmark badge */}
                    {completed && (
                      <g transform={`translate(${radius - 6}, ${-(radius - 5)})`}>
                        <circle cx="0" cy="0" r="7.5" fill={pal.doorInner} stroke={pal.platform} strokeWidth="1.8" />
                        <path
                          d="M -3 0.5 L -0.8 2.8 L 3.4 -2.2"
                          fill="none"
                          stroke={pal.platform}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </g>
                    )}

                    {/* Tiny 5-box indicator under unlocked/completed campaign nodes */}
                    {isCampaign && unlocked && (
                      <g transform={`translate(${-((5 * 6 + 4 * 2) / 2)}, ${radius + 6})`}>
                        {[0, 1, 2, 3, 4].map((boxIdx) => (
                          <rect
                            key={boxIdx}
                            x={boxIdx * 8}
                            y="0"
                            width="6"
                            height="6"
                            rx="1"
                            fill={completed ? '#141210' : 'none'}
                            stroke="#141210"
                            strokeWidth="1.1"
                            opacity={completed ? 0.9 : 0.45}
                          />
                        ))}
                      </g>
                    )}

                    {/* Best deaths count cleanly unboxed under completed node */}
                    {!isCampaign && completed && best !== undefined && (
                      <text
                        x="0"
                        y="39"
                        textAnchor="middle"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="10"
                        fontWeight="700"
                        fill={pal.hudText}
                        opacity="0.7"
                      >
                        {best} {best === 1 ? 'death' : 'deaths'}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Animated mini silhouette character standing on the selected point */}
              <g
                style={{
                  transform: `translate(${markerPos.x}px, ${markerPos.y - (isCampaign ? 39 : 44)}px)`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  pointerEvents: 'none',
                }}
              >
                <rect x="-7.5" y="-12" width="15" height="21" rx="4" fill={pal.player} />
                <rect x="-4.8" y="-6.2" width="2.4" height="3.2" rx="0.6" fill={pal.playerEye} />
                <rect x="2.4" y="-6.2" width="2.4" height="3.2" rx="0.6" fill={pal.playerEye} />
                <path d="M -4.5 9 L 0 14.5 L 4.5 9 Z" fill={pal.player} />
              </g>
            </svg>
          </div>
        </div>

        {/* Selected point footer strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-t px-4 py-3.5 sm:px-6 sm:py-4"
          style={{ borderColor: 'rgba(28, 24, 20, 0.12)' }}
        >
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-bold opacity-60 tabular-nums">
                {isCampaign
                  ? `POINT ${selectedEntry.id}/${entries.length}`
                  : `LEVEL ${selectedEntry.id}/${entries.length}`}
              </span>
              <h3 className="truncate text-lg font-extrabold tracking-tight">
                {selectedEntry.title}
              </h3>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold opacity-65">
              <span>{selectedEntry.subtitle}</span>
              {isCampaign && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>5 levels inside</span>
                </>
              )}
              {completedItems.includes(selectedIndex) && bestDeaths[selectedIndex] !== undefined && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Skull className="h-3 w-3" aria-hidden="true" />
                    Best {bestDeaths[selectedIndex]}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onPlayPoint(selectedIndex, worldId)}
            style={{ backgroundColor: pal.platform, color: pal.bg }}
            className="flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition-transform hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>
              {isCampaign ? `Play Point ${selectedEntry.id}` : `Play Level ${selectedEntry.id}`}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
