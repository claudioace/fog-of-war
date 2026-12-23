import { useEffect, useRef } from 'react';
import { usePingStore } from '../../store/usePingStore';
import './PingOverlay.css';

export default function PingOverlay({ isPlayerView = false }) {
  const canvasRef = useRef(null);
  const cursorRef = useRef({
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  });

  const pingTriggerId = usePingStore((state) => state.pingTriggerId);
  const pingConfig = usePingStore((state) => state.pingConfig);

  useEffect(() => {
    if (isPlayerView) return;

    const handlePointerMove = (event) => {
      cursorRef.current = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isPlayerView]);

  useEffect(() => {
    if (pingTriggerId === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const { initialRadius, ringCount, durationMs, speed, lineWidth, color } = pingConfig;
    const effectiveDuration = durationMs / Math.max(0.1, speed);
    const startTime = performance.now();
    let animationFrameId = null;

    const renderFrame = (now) => {
      const elapsed = now - startTime;
      const totalProgress = Math.min(1, elapsed / effectiveDuration);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { x, y } = isPlayerView
        ? usePingStore.getState().remoteCursor || {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          }
        : cursorRef.current;
      const stagger = 0.25;
      const ringDuration = 1 / (1 + (ringCount - 1) * stagger);

      for (let i = 0; i < ringCount; i++) {
        const ringStart = i * stagger * ringDuration;
        const localProgress = (totalProgress - ringStart) / ringDuration;

        if (localProgress <= 0 || localProgress >= 1) continue;

        const radius = initialRadius * (1 - localProgress);

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        ctx.restore();
      }

      if (totalProgress < 1) {
        animationFrameId = requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animationFrameId = requestAnimationFrame(renderFrame);

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [pingTriggerId, pingConfig]);

  return <canvas ref={canvasRef} className="ping-overlay" aria-hidden="true" />;
}
