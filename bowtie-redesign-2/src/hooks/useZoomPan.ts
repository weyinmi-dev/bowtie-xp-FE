import { useCallback, useEffect, useRef, useState } from "react";

const MIN_SCALE = 0.25;
const MAX_SCALE = 2.5;
const ZOOM_STEP = 0.15;
const WHEEL_ZOOM_SENSITIVITY = 0.001;
const DEFAULT_POSITION: Position = { x: 0, y: 120 };
const FALLBACK_CONTENT_SIZE = { width: 2570, height: 896 };

interface Position {
  x: number;
  y: number;
}

interface UseZoomPanReturn {
  containerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  scale: number;
  position: Position;
  panBy: (deltaX: number, deltaY: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomToFit: () => void;
  resetZoom: () => void;
  transformStyle: React.CSSProperties;
}

function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function useZoomPan(initialScale = 0.490546): UseZoomPanReturn {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const initialScaleValue = clampScale(initialScale);

  const [scale, setScale] = useState(initialScaleValue);
  const [position, setPosition] = useState<Position>(DEFAULT_POSITION);
  const [isDraggingState, setIsDraggingState] = useState(false);

  // Refs for drag state to avoid re-renders during drag
  const isDragging = useRef(false);
  const dragStart = useRef<Position>({ x: 0, y: 0 });
  const scaleRef = useRef(scale);
  const positionRef = useRef(position);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  const zoomAtPoint = useCallback(
    (newScale: number, clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;

      const clamped = clampScale(newScale);
      const rect = container.getBoundingClientRect();

      // Point in container space where the cursor is
      const pointX = clientX - rect.left;
      const pointY = clientY - rect.top;

      const prevScale = scaleRef.current;
      if (clamped === prevScale) return;

      const prevPosition = positionRef.current;
      const ratio = clamped / prevScale;
      const nextPosition = {
        x: pointX - ratio * (pointX - prevPosition.x),
        y: pointY - ratio * (pointY - prevPosition.y),
      };

      scaleRef.current = clamped;
      positionRef.current = nextPosition;
      setScale(clamped);
      setPosition(nextPosition);
    },
    [],
  );

  const zoomIn = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    zoomAtPoint(scaleRef.current + ZOOM_STEP, centerX, centerY);
  }, [zoomAtPoint]);

  const zoomOut = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    zoomAtPoint(scaleRef.current - ZOOM_STEP, centerX, centerY);
  }, [zoomAtPoint]);

  const panBy = useCallback((deltaX: number, deltaY: number) => {
    const nextPosition = {
      x: positionRef.current.x + deltaX,
      y: positionRef.current.y + deltaY,
    };

    positionRef.current = nextPosition;
    setPosition(nextPosition);
  }, []);

  const zoomToFit = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const containerRect = container.getBoundingClientRect();
    const contentBounds = content.firstElementChild as HTMLElement | null;
    const contentWidth =
      contentBounds?.clientWidth || FALLBACK_CONTENT_SIZE.width;
    const contentHeight =
      contentBounds?.clientHeight || FALLBACK_CONTENT_SIZE.height;

    const scaleX = containerRect.width / contentWidth;
    const scaleY = containerRect.height / contentHeight;
    const fitScale = clampScale(Math.min(scaleX, scaleY) * 0.95);

    const scaledWidth = contentWidth * fitScale;
    const scaledHeight = contentHeight * fitScale;

    const nextPosition = {
      x: (containerRect.width - scaledWidth) / 2,
      y: (containerRect.height - scaledHeight) / 2,
    };

    scaleRef.current = fitScale;
    positionRef.current = nextPosition;
    setScale(fitScale);
    setPosition(nextPosition);
  }, []);

  const resetZoom = useCallback(() => {
    scaleRef.current = initialScaleValue;
    positionRef.current = DEFAULT_POSITION;
    setScale(initialScaleValue);
    setPosition(DEFAULT_POSITION);
  }, [initialScaleValue]);

  // Wheel zoom (Ctrl + scroll)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId = 0;
    let pendingWheel: {
      clientX: number;
      clientY: number;
      deltaY: number;
    } | null = null;

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();

      pendingWheel = {
        clientX: e.clientX,
        clientY: e.clientY,
        deltaY: e.deltaY,
      };

      if (frameId) return;

      frameId = globalThis.requestAnimationFrame(() => {
        frameId = 0;
        if (!pendingWheel) return;

        const delta = -pendingWheel.deltaY * WHEEL_ZOOM_SENSITIVITY;
        const nextScale = scaleRef.current + delta * scaleRef.current;

        zoomAtPoint(nextScale, pendingWheel.clientX, pendingWheel.clientY);
        pendingWheel = null;
      });
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
      if (frameId) {
        globalThis.cancelAnimationFrame(frameId);
      }
    };
  }, [zoomAtPoint]);

  // Pan (click + drag)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseDown = (e: MouseEvent) => {
      // Only primary button, ignore if clicking on interactive elements
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (target.closest("button, a, input, select, textarea")) return;

      isDragging.current = true;
      dragStart.current = {
        x: e.clientX - positionRef.current.x,
        y: e.clientY - positionRef.current.y,
      };
      setIsDraggingState(true);
      container.style.cursor = "grabbing";
      e.preventDefault();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const newX = e.clientX - dragStart.current.x;
      const newY = e.clientY - dragStart.current.y;
      positionRef.current = { x: newX, y: newY };
      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setIsDraggingState(false);
      container.style.cursor = "grab";
    };

    container.addEventListener("mousedown", handleMouseDown);
    globalThis.addEventListener("mousemove", handleMouseMove);
    globalThis.addEventListener("mouseup", handleMouseUp);

    // Set initial cursor
    container.style.cursor = "grab";

    return () => {
      container.removeEventListener("mousedown", handleMouseDown);
      globalThis.removeEventListener("mousemove", handleMouseMove);
      globalThis.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const transformStyle: React.CSSProperties = {
    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
    transformOrigin: "0 0",
    transition: isDraggingState ? "none" : "transform 0.2s ease-out",
    willChange: "transform",
  };

  return {
    containerRef,
    contentRef,
    panBy,
    scale,
    position,
    zoomIn,
    zoomOut,
    zoomToFit,
    resetZoom,
    transformStyle,
  };
}
