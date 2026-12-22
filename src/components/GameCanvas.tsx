import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type { InputState, LevelPalette } from '../game/types';

interface GameCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isPlaying: boolean;
  reversed: boolean;
  palette: LevelPalette;
  onInput: (partial: Partial<InputState>) => void;
  onClearInputs: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

const LEFT_CODES = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_CODES = new Set(['ArrowRight', 'KeyD']);
const JUMP_CODES = new Set(['ArrowUp', 'KeyW', 'Space']);

export function GameCanvas({
  canvasRef,
  isPlaying,
  reversed,
  palette,
  onInput,
  onClearInputs,
  onRestart,
  onMenu,
}: GameCanvasProps) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [activeTouch, setActiveTouch] = useState({ left: false, right: false, jump: false });

  const heldLeft = useRef(new Set<string>());
  const heldRight = useRef(new Set<string>());
  const heldJump = useRef(new Set<string>());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkTouch = () => {
      const hasCoarse = window.matchMedia('(pointer: coarse)').matches;
      const hasTouchPoints = navigator.maxTouchPoints > 0;
      setIsTouchDevice(hasCoarse || hasTouchPoints);
    };
    checkTouch();
    const mq = window.matchMedia('(pointer: coarse)');
    mq.addEventListener?.('change', checkTouch);
    return () => mq.removeEventListener?.('change', checkTouch);
  }, []);

  useEffect(() => {
    const syncKeyboard = () => {
      onInput({
        left: heldLeft.current.size > 0,
        right: heldRight.current.size > 0,
        jumpHeld: heldJump.current.size > 0,
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (LEFT_CODES.has(e.code) || RIGHT_CODES.has(e.code) || JUMP_CODES.has(e.code)) {
        e.preventDefault();
      }
      if (!isPlaying) return;

      if (e.code === 'KeyR' && !e.repeat) {
        e.preventDefault();
        onRestart();
        return;
      }

      if (e.code === 'Escape' && !e.repeat) {
        e.preventDefault();
        onMenu();
        return;
      }

      if (LEFT_CODES.has(e.code)) {
        heldLeft.current.add(e.code);
        syncKeyboard();
      } else if (RIGHT_CODES.has(e.code)) {
        heldRight.current.add(e.code);
        syncKeyboard();
      } else if (JUMP_CODES.has(e.code)) {
        const wasEmpty = heldJump.current.size === 0;
        heldJump.current.add(e.code);
        if (wasEmpty && !e.repeat) {
          onInput({ jumpHeld: true, jumpPressed: true });
        } else {
          syncKeyboard();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      let changed = false;
      if (heldLeft.current.delete(e.code)) changed = true;
      if (heldRight.current.delete(e.code)) changed = true;
      if (heldJump.current.delete(e.code)) changed = true;
      if (changed) syncKeyboard();
    };

    const handleBlur = () => {
      heldLeft.current.clear();
      heldRight.current.clear();
      heldJump.current.clear();
      setActiveTouch({ left: false, right: false, jump: false });
      onClearInputs();
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isPlaying, onClearInputs, onInput, onMenu, onRestart]);

  // Reset held touch buttons when leaving gameplay
  useEffect(() => {
    if (!isPlaying) {
      heldLeft.current.clear();
      heldRight.current.clear();
      heldJump.current.clear();
      setActiveTouch({ left: false, right: false, jump: false });
    }
  }, [isPlaying]);

  const handleTouchStart = (control: 'left' | 'right' | 'jump') => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setActiveTouch((prev) => ({ ...prev, [control]: true }));
    if (control === 'left') {
      onInput({ left: true });
    } else if (control === 'right') {
      onInput({ right: true });
    } else {
      onInput({ jumpHeld: true, jumpPressed: true });
    }
  };

  const handleTouchEnd = (control: 'left' | 'right' | 'jump') => (e: React.PointerEvent) => {
    e.preventDefault();
    setActiveTouch((prev) => ({ ...prev, [control]: false }));
    if (control === 'left') {
      onInput({ left: false });
    } else if (control === 'right') {
      onInput({ right: false });
    } else {
      onInput({ jumpHeld: false });
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="False Floor game canvas" />

      {isPlaying && isTouchDevice && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Direction buttons */}
          <div className="pointer-events-auto flex items-center gap-3">
            <button
              type="button"
              aria-label="Move left"
              onPointerDown={handleTouchStart('left')}
              onPointerUp={handleTouchEnd('left')}
              onPointerCancel={handleTouchEnd('left')}
              style={{
                backgroundColor: activeTouch.left ? palette.platform : 'rgba(28, 24, 20, 0.36)',
                color: palette.playerEye,
                borderColor: 'rgba(255, 255, 255, 0.22)',
              }}
              className="flex h-16 w-16 touch-none items-center justify-center rounded-xl border backdrop-blur-xs transition-transform active:scale-95"
            >
              {reversed ? <ArrowRight className="h-7 w-7" /> : <ArrowLeft className="h-7 w-7" />}
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={handleTouchStart('right')}
              onPointerUp={handleTouchEnd('right')}
              onPointerCancel={handleTouchEnd('right')}
              style={{
                backgroundColor: activeTouch.right ? palette.platform : 'rgba(28, 24, 20, 0.36)',
                color: palette.playerEye,
                borderColor: 'rgba(255, 255, 255, 0.22)',
              }}
              className="flex h-16 w-16 touch-none items-center justify-center rounded-xl border backdrop-blur-xs transition-transform active:scale-95"
            >
              {reversed ? <ArrowLeft className="h-7 w-7" /> : <ArrowRight className="h-7 w-7" />}
            </button>
          </div>

          {/* Jump button */}
          <button
            type="button"
            aria-label="Jump"
            onPointerDown={handleTouchStart('jump')}
            onPointerUp={handleTouchEnd('jump')}
            onPointerCancel={handleTouchEnd('jump')}
            style={{
              backgroundColor: activeTouch.jump ? palette.accent : 'rgba(28, 24, 20, 0.42)',
              color: palette.playerEye,
              borderColor: 'rgba(255, 255, 255, 0.25)',
            }}
            className="pointer-events-auto flex h-18 w-18 touch-none items-center justify-center rounded-full border backdrop-blur-xs transition-transform active:scale-95"
          >
            <ArrowUp className="h-8 w-8" />
          </button>
        </div>
      )}
    </div>
  );
}
