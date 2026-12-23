import { useEffect, useRef, useState } from 'react';
import { useToolbarStore } from '../../store/useToolbarStore';
import { useVisorStore } from '../../store/useVisorStore';
import { clampPan } from '../../utils/clampPan';
import './Visor.css';

export default function Visor() {
  const imageUrl = useVisorStore((state) => state.imageUrl);
  const dimensions = useVisorStore((state) => state.dimensions);
  const activeTool = useVisorStore((state) => state.activeTool);
  const pan = useVisorStore((state) => state.pan);
  const setPan = useVisorStore((state) => state.setPan);

  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);
  const verticalSide = useToolbarStore((state) => state.verticalSide);

  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const isPanMode = activeTool === 'pan';
  const toolbarState = { isOpen, orientation, horizontalSide, verticalSide };

  useEffect(() => {
    if (!imageUrl) return;

    const syncPan = () => {
      const currentPan = useVisorStore.getState().pan;
      const clamped = clampPan(currentPan, dimensions, {
        isOpen,
        orientation,
        horizontalSide,
        verticalSide,
      });
      if (clamped.x !== currentPan.x || clamped.y !== currentPan.y) {
        setPan(clamped);
      }
    };

    syncPan();
    window.addEventListener('resize', syncPan);
    return () => window.removeEventListener('resize', syncPan);
  }, [imageUrl, dimensions, isOpen, orientation, horizontalSide, verticalSide, setPan]);

  const handlePointerDown = (event) => {
    if (!isPanMode || !imageUrl) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX - pan.x,
      y: event.clientY - pan.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!isDragging || !isPanMode) return;
    const nextPan = {
      x: event.clientX - dragStartRef.current.x,
      y: event.clientY - dragStartRef.current.y,
    };
    setPan(clampPan(nextPan, dimensions, toolbarState));
  };

  const handlePointerUp = (event) => {
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
  };

  if (!imageUrl) {
    return (
      <section className="visor visor--empty" aria-label="Map Visor">
        <p className="visor__placeholder">No map loaded</p>
      </section>
    );
  }

  return (
    <section
      className={`visor ${isPanMode ? 'visor--pan' : ''} ${
        isDragging ? 'visor--dragging' : ''
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label="Map Visor"
    >
      <div
        className={`visor__stage ${!isDragging ? 'visor__stage--animated' : ''}`}
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
          transform: `translate(${pan.x}px, ${pan.y}px)`,
        }}
      >
        <img
          src={imageUrl}
          alt="Map background"
          className="visor__layer visor__layer--background"
          draggable={false}
        />
        <canvas
          className="visor__layer visor__layer--fog"
          width={dimensions.width}
          height={dimensions.height}
        />
        <canvas
          className="visor__layer visor__layer--ui"
          width={dimensions.width}
          height={dimensions.height}
        />
      </div>
    </section>
  );
}
