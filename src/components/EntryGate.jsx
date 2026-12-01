import { useEffect, useRef, useState } from "react";

const isDrawnLetterF = (strokes) => {
  const points = strokes.flat();
  if (points.length < 4) return false;

  const minX = Math.min(...points.map(({ x }) => x));
  const maxX = Math.max(...points.map(({ x }) => x));
  const minY = Math.min(...points.map(({ y }) => y));
  const maxY = Math.max(...points.map(({ y }) => y));
  const width = maxX - minX;
  const height = maxY - minY;
  if (width < 30 || height < 45) return false;

  const runs = strokes.flatMap((stroke) => {
    const strokeRuns = [];
    let activeRun = null;

    stroke.slice(1).forEach((point, index) => {
      const previous = stroke[index];
      const dx = point.x - previous.x;
      const dy = point.y - previous.y;
      const direction = Math.abs(dy) > Math.abs(dx) * 1.25
        ? "vertical"
        : Math.abs(dx) > Math.abs(dy) * 1.25
          ? "horizontal"
          : "diagonal";

      if (direction === "diagonal") {
        if (activeRun) activeRun.points.push(point);
        return;
      }

      if (!activeRun || activeRun.direction !== direction) {
        activeRun = { direction, points: [previous, point] };
        strokeRuns.push(activeRun);
      } else {
        activeRun.points.push(point);
      }
    });

    return strokeRuns.map(({ direction, points: runPoints }) => {
      const xs = runPoints.map(({ x }) => (x - minX) / width);
      const ys = runPoints.map(({ y }) => (y - minY) / height);
      return {
        direction,
        minX: Math.min(...xs),
        maxX: Math.max(...xs),
        minY: Math.min(...ys),
        maxY: Math.max(...ys),
      };
    });
  });

  const hasStem = runs.some(
    ({ direction, minX: left, maxX: right, minY: top, maxY: bottom }) =>
      direction === "vertical" && bottom - top >= 0.35 && right - left <= 0.3 && left <= 0.48
  );
  const hasTopBar = runs.some(
    ({ direction, minX: left, maxX: right, minY: top, maxY: bottom }) =>
      direction === "horizontal" && right - left >= 0.24 && bottom - top <= 0.3 && top <= 0.45
  );
  const hasMiddleBar = runs.some(
    ({ direction, minX: left, maxX: right, minY: top, maxY: bottom }) => {
      const middle = (top + bottom) / 2;
      return direction === "horizontal" && right - left >= 0.16 && bottom - top <= 0.32 && middle > 0.22 && middle < 0.86;
    }
  );

  return hasStem && hasTopBar && hasMiddleBar;
};

export const EntryGate = ({ onEnter }) => {
  const canvasRef = useRef(null);
  const gateRef = useRef(null);
  const enterButtonRef = useRef(null);
  const strokesRef = useRef([]);
  const drawingRef = useRef(false);
  const entryStartedRef = useRef(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [isLetterF, setIsLetterF] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    enterButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (hasDrawing) return undefined;

    const hintTimer = window.setTimeout(() => setShowHint(true), 1800);
    return () => window.clearTimeout(hintTimer);
  }, [hasDrawing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const resizeCanvas = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * pixelRatio;
      canvas.height = window.innerHeight * pixelRatio;
      canvas.getContext("2d").setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    return () => window.removeEventListener("resize", resizeCanvas);
  }, []);

  const getPoint = (event) => {
    const canvas = canvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
  };

  const startDrawing = (event) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const point = getPoint(event);

    drawingRef.current = true;
    canvas.setPointerCapture(event.pointerId);
    strokesRef.current.push([point]);
    setHasDrawing(true);
    setIsLetterF(false);
    setShowHint(false);

    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineWidth = 8;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#ff3434";
  };

  const continueDrawing = (event) => {
    if (!drawingRef.current) return;
    event.preventDefault();

    const point = getPoint(event);
    const context = canvasRef.current.getContext("2d");
    strokesRef.current.at(-1).push(point);
    context.lineTo(point.x, point.y);
    context.stroke();
  };

  const enterPortfolio = () => {
    if (entryStartedRef.current) return;
    entryStartedRef.current = true;
    setIsExiting(true);

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onEnter, prefersReducedMotion ? 0 : 700);
  };

  const finishDrawing = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const completedF = isDrawnLetterF(strokesRef.current);
    setIsLetterF(completedF);
    if (completedF) enterPortfolio();
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    strokesRef.current = [];
    setHasDrawing(false);
    setIsLetterF(false);
    setShowHint(false);
  };

  const handleGateKeyDown = (event) => {
    if (event.key === "Tab") {
      const buttons = [...gateRef.current.querySelectorAll("button:not(:disabled)")];
      const firstButton = buttons[0];
      const lastButton = buttons.at(-1);

      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
      return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "F5", "Backspace", "Delete"].includes(event.key)) return;

    if (event.key.length === 1 || ["Enter", "Escape"].includes(event.key)) {
      event.preventDefault();
      enterPortfolio();
    }
  };

  return (
    <div
      ref={gateRef}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio entry screen"
      onKeyDown={handleGateKeyDown}
      className={`fixed inset-0 z-[100] overflow-hidden bg-black/70 backdrop-blur-3xl ${isExiting ? "animate-fade-out" : ""}`}
    >
      <div aria-hidden="true" className="absolute inset-0 animate-background-pulse">
        <div
          className="absolute -inset-[12%] animate-water-flow"
          style={{
            background:
              "radial-gradient(ellipse at 52% 16%, rgba(255, 0, 0, 0.88), transparent 43%), radial-gradient(ellipse at 52% 76%, rgba(150, 150, 160, 0.42), transparent 35%), linear-gradient(155deg, #260000 0%, #120707 43%, #030303 78%)",
            filter: "blur(48px) saturate(125%)",
          }}
        />
        <div
          className="absolute -inset-[18%] animate-water-flow-reverse opacity-60"
          style={{
            background:
              "radial-gradient(ellipse at 26% 44%, rgba(180, 20, 20, 0.42), transparent 32%), radial-gradient(ellipse at 74% 72%, rgba(180, 180, 190, 0.28), transparent 34%)",
            filter: "blur(62px)",
          }}
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-black/10 backdrop-blur-sm" />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
        onPointerDown={startDrawing}
        onPointerMove={continueDrawing}
        onPointerUp={finishDrawing}
        onPointerCancel={finishDrawing}
      />

      {showHint && !hasDrawing && (
        <p className="pointer-events-none absolute left-1/2 top-8 z-10 w-[90%] -translate-x-1/2 text-center text-sm text-white/80 animate-pulse motion-reduce:animate-none sm:top-10 sm:text-base" role="status">
          Draw F or press any key to enter, or use the button below.
        </p>
      )}

      {hasDrawing && !isLetterF && (
        <p className="pointer-events-none absolute left-1/2 top-8 z-10 w-[90%] -translate-x-1/2 text-center text-sm text-white/70 sm:top-10 sm:text-base" role="status">
          Try one tall line with two horizontal bars.
        </p>
      )}

      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 sm:bottom-10">
        {hasDrawing && (
          <button
            type="button"
            onClick={clearDrawing}
            className="rounded-full px-5 py-3 text-sm text-white/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            Clear
          </button>
        )}
        <button
          ref={enterButtonRef}
          type="button"
          onClick={enterPortfolio}
          className="rounded-full bg-primary px-7 py-3 font-medium text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          Enter portfolio
        </button>
      </div>
    </div>
  );
};
