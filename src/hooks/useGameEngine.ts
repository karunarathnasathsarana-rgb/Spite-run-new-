import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine';
import { LEVELS } from '../game/levels';
import { WORLD_POINTS } from '../game/worldPoints';
import { loadProgress } from '../game/storage';
import type { HudSnapshot, InputState, WorldId } from '../game/types';

function createInitialHud(): HudSnapshot {
  const progress = loadProgress(LEVELS.length, WORLD_POINTS.length);
  const firstPoint = WORLD_POINTS[0];
  const firstLevel = firstPoint.levels[0];
  return {
    screen: 'WORLD_MAP',
    worldId: 'campaign',
    pointIndex: 0,
    pointCount: WORLD_POINTS.length,
    subLevelIndex: 0,
    subLevelCount: firstPoint.levels.length,
    pointTitle: firstPoint.title,
    levelTitle: firstLevel.title,
    levelSubtitle: firstLevel.subtitle,
    deathsThisRun: 0,
    deathsThisPoint: 0,
    deathsThisLevel: 0,
    elapsedSeconds: 0,
    muted: progress.muted,
    reversed: false,
    palette: firstLevel.palette,
    unlockedCount: progress.unlockedCount,
    completedLevels: progress.completedLevels,
    bestDeaths: progress.bestDeaths,
    bestRunDeaths: progress.bestRunDeaths,
    bestRunTime: progress.bestRunTime,
    pointUnlockedCount: progress.pointUnlockedCount,
    completedPoints: progress.completedPoints,
    pointBestDeaths: progress.pointBestDeaths,
    pointBestRunDeaths: progress.pointBestRunDeaths,
    pointBestRunTime: progress.pointBestRunTime,
  };
}

export function useGameEngine() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.start();

    const handleResize = () => {
      engine.resize();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const setInput = useCallback((partial: Partial<InputState>) => {
    engineRef.current?.setInput(partial);
  }, []);

  const clearInputs = useCallback(() => {
    engineRef.current?.clearInputs();
  }, []);

  const startNewGame = useCallback((worldId?: WorldId) => {
    engineRef.current?.startNewGame(worldId);
  }, []);

  const openMap = useCallback((worldId?: WorldId) => {
    engineRef.current?.openMap(worldId);
  }, []);

  const switchWorld = useCallback((worldId: WorldId) => {
    engineRef.current?.switchWorld(worldId);
  }, []);

  const selectPoint = useCallback((pointIndex: number, worldId?: WorldId) => {
    engineRef.current?.selectPoint(pointIndex, worldId);
  }, []);

  const nextPoint = useCallback(() => {
    engineRef.current?.nextPoint();
  }, []);

  const restartLevel = useCallback(() => {
    engineRef.current?.restartLevel();
  }, []);

  const returnToMenu = useCallback(() => {
    engineRef.current?.returnToMenu();
  }, []);

  const toggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  return {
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
    returnToMenu,
    toggleMute,
  };
}
