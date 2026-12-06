import { useEffect, useRef } from "react";

interface GestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onPinch?: (scale: number) => void;
  threshold?: number;
  velocityThreshold?: number;
}

// Touches that begin on a control (buttons, sliders, inputs, links) belong to
// that control, never to a swipe — otherwise dragging the progress bar or
// tapping near Play could skip tracks.
const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="slider"], [role="switch"], [role="button"], [data-no-gesture]';

const startsOnControl = (target: EventTarget | null) =>
  target instanceof Element && !!target.closest(INTERACTIVE_SELECTOR);

export const useGestures = (options: GestureOptions) => {
  const ref = useRef<HTMLElement>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let start: { x: number; y: number; t: number } | null = null;
    let lastTouches: TouchList | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 1 || startsOnControl(e.target)) {
        start = null;
        return;
      }
      const touch = e.touches[0];
      start = { x: touch.clientX, y: touch.clientY, t: Date.now() };
      lastTouches = e.touches;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const { onPinch } = optionsRef.current;
      if (e.touches.length === 2 && lastTouches?.length === 2 && onPinch) {
        onPinch(getDistance(e.touches[0], e.touches[1]) / getDistance(lastTouches[0], lastTouches[1]));
      }
      lastTouches = e.touches;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!start || e.touches.length > 0) return;
      const { onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown, threshold = 50, velocityThreshold = 0.3 } =
        optionsRef.current;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const velocity = Math.hypot(dx, dy) / Math.max(1, Date.now() - start.t);
      start = null;
      lastTouches = null;

      if ((Math.abs(dx) > threshold || Math.abs(dy) > threshold) && velocity > velocityThreshold) {
        if (Math.abs(dx) > Math.abs(dy)) {
          (dx > 0 ? onSwipeRight : onSwipeLeft)?.();
        } else {
          (dy > 0 ? onSwipeDown : onSwipeUp)?.();
        }
      }
    };

    const cancel = () => {
      start = null;
      lastTouches = null;
    };

    element.addEventListener("touchstart", handleTouchStart, { passive: true });
    element.addEventListener("touchmove", handleTouchMove, { passive: true });
    element.addEventListener("touchend", handleTouchEnd, { passive: true });
    element.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      element.removeEventListener("touchstart", handleTouchStart);
      element.removeEventListener("touchmove", handleTouchMove);
      element.removeEventListener("touchend", handleTouchEnd);
      element.removeEventListener("touchcancel", cancel);
    };
  }, []);

  return ref;
};

const getDistance = (a: Touch, b: Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
