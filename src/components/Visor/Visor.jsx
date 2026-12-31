import { useEffect, useRef, useState } from 'react';
import { useFogStore } from '../../store/useFogStore';
import { usePingStore } from '../../store/usePingStore';
import { useToolbarStore } from '../../store/useToolbarStore';
import { useVisorStore } from '../../store/useVisorStore';
import { clampPan } from '../../utils/clampPan';
import { fillFogLayer } from '../../utils/fogPattern';
import { createSyncChannel } from '../../utils/playerSync';
import './Visor.css';

export default function Visor({ isPlayerView = false }) {
  const imageUrl = useVisorStore((state) => state.imageUrl);
  const dimensions = useVisorStore((state) => state.dimensions);
  const activeTool = useVisorStore((state) => state.activeTool);
  const pan = useVisorStore((state) => state.pan);
  const zoomPercent = useVisorStore((state) => state.zoomPercent);
  const eraserSizePercent = useVisorStore((state) => state.eraserSizePercent);
  const brushSizePercent = useVisorStore((state) => state.brushSizePercent);
  const playerViewport = useVisorStore((state) => state.playerViewport);
  const playerCamera = useVisorStore((state) => state.playerCamera);
  const playerScale = useVisorStore((state) => state.playerScale);
  const isPlayerWindowOpen = useVisorStore((state) => state.isPlayerWindowOpen);
  const isPlayerFlipped = useVisorStore((state) => state.isPlayerFlipped);
  const setPan = useVisorStore((state) => state.setPan);
  const setPlayerViewport = useVisorStore((state) => state.setPlayerViewport);
  const setPlayerCamera = useVisorStore((state) => state.setPlayerCamera);
  const setPlayerWindowOpen = useVisorStore((state) => state.setPlayerWindowOpen);

  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);
  const verticalSide = useToolbarStore((state) => state.verticalSide);

  const fogType = useFogStore((state) => state.type);
  const fogColor = useFogStore((state) => state.color);
  const fogOpacity = useFogStore((state) => (isPlayerView ? 1 : state.opacity));
  const fogPatternScale = useFogStore((state) => state.patternScale);
  const pingTriggerId = usePingStore((state) => state.pingTriggerId);
  const pendingFogDataUrl = useFogStore((state) => state.pendingFogDataUrl);
  const setFogCanvas = useFogStore((state) => state.setFogCanvas);
  const setMaskCanvas = useFogStore((state) => state.setMaskCanvas);
  const setPendingFogDataUrl = useFogStore((state) => state.setPendingFogDataUrl);

  const [isDragging, setIsDragging] = useState(false);
  const [isHoveringFrame, setIsHoveringFrame] = useState(false);
  const [isDraggingFrame, setIsDraggingFrame] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const frameDragStartRef = useRef({ x: 0, y: 0 });
  const lastErasePosRef = useRef(null);
  const fogCanvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const styledFogCanvasRef = useRef(null);
  const uiCanvasRef = useRef(null);
  const syncChannelRef = useRef(null);
  const lastMaskSyncRef = useRef(0);
  const cursorPosRef = useRef(null);

  const isPanMode = activeTool === 'pan';
  const isEraserMode = activeTool === 'eraser';
  const isBrushMode = activeTool === 'brush';
  const isPaintTool = isEraserMode || isBrushMode;
  const toolbarState = { isOpen, orientation, horizontalSide, verticalSide };
  const activeSizePercent = isBrushMode ? brushSizePercent : eraserSizePercent;
  const activeDiameter =
    Math.min(dimensions.width, dimensions.height) * (activeSizePercent / 100);
  const activeRadius = activeDiameter / 2;

  const dmZoom = isPlayerView ? 1 : zoomPercent / 100;
  const scaledDimensions = {
    width: dimensions.width * dmZoom,
    height: dimensions.height * dmZoom,
  };
  const computedScale =
    !isPlayerView &&
    playerViewport &&
    dimensions.width > 0 &&
    dimensions.height > 0
      ? Math.max(
          playerViewport.width / dimensions.width,
          playerViewport.height / dimensions.height,
          1
        )
      : 1;
  const frameWidth = playerViewport ? playerViewport.width / computedScale : 0;
  const frameHeight = playerViewport ? playerViewport.height / computedScale : 0;

  const clampCamera = (cam) => {
    const maxX = Math.max(0, dimensions.width - frameWidth);
    const maxY = Math.max(0, dimensions.height - frameHeight);
    return {
      x: Math.min(Math.max(0, cam.x), maxX),
      y: Math.min(Math.max(0, cam.y), maxY),
    };
  };

  useEffect(() => {
    if (isPlayerView || !playerViewport || dimensions.width === 0) return;
    const clamped = clampCamera(playerCamera);
    if (clamped.x !== playerCamera.x || clamped.y !== playerCamera.y) {
      setPlayerCamera(clamped);
    }
  }, [isPlayerView, playerViewport, dimensions.width, dimensions.height, frameWidth, frameHeight]);

  const sendStateToPlayer = () => {
    const channel = syncChannelRef.current;
    if (!channel || isPlayerView) return;
    const visorState = useVisorStore.getState();
    const fogState = useFogStore.getState();
    const cam = visorState.playerCamera;
    channel.postMessage({
      type: 'SYNC_STATE',
      payload: {
        imageUrl: visorState.imageUrl,
        dimensions: visorState.dimensions,
        pan: {
          x: -cam.x * computedScale,
          y: -cam.y * computedScale,
        },
        playerScale: computedScale,
        isPlayerFlipped: visorState.isPlayerFlipped,
        fogConfig: {
          type: fogState.type,
          color: fogState.color,
          patternScale: fogState.patternScale,
        },
      },
    });
  };

  const sendMaskToPlayer = (force = false) => {
    const channel = syncChannelRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!channel || !maskCanvas || isPlayerView) return;

    const now = performance.now();
    if (!force && now - lastMaskSyncRef.current < 80) return;
    lastMaskSyncRef.current = now;

    channel.postMessage({
      type: 'SYNC_FOG_MASK',
      payload: {
        maskDataUrl: maskCanvas.toDataURL('image/png'),
      },
    });
  };

  useEffect(() => {
    const channel = createSyncChannel((message) => {
      if (!message || !message.type) return;

      if (isPlayerView) {
        if (message.type === 'SYNC_STATE') {
          const {
            imageUrl: nextUrl,
            dimensions: nextDims,
            pan: nextPan,
            playerScale: nextScale,
            isPlayerFlipped: nextFlipped,
            fogConfig,
          } = message.payload;
          useVisorStore.setState({
            imageUrl: nextUrl,
            dimensions: nextDims,
            pan: nextPan,
            playerScale: nextScale ?? 1,
            isPlayerFlipped: nextFlipped ?? false,
          });
          if (fogConfig) {
            useFogStore.getState().setFogConfig({ ...fogConfig, opacity: 1 });
          }
        } else if (message.type === 'SYNC_FOG_MASK') {
          useFogStore
            .getState()
            .setPendingFogDataUrl(message.payload.maskDataUrl);
        } else if (message.type === 'SYNC_PING') {
          usePingStore.getState().updatePingConfig(message.payload.pingConfig);
          usePingStore.getState().triggerPing();
        } else if (message.type === 'SYNC_CURSOR') {
          const pos = message.payload;
          cursorPosRef.current = pos;
          const currentPan = useVisorStore.getState().pan;
          usePingStore
            .getState()
            .setRemoteCursor(
              pos ? { x: pos.x + currentPan.x, y: pos.y + currentPan.y } : null
            );
          drawPlayerCursor(pos);
        }
      } else {
        if (message.type === 'PLAYER_READY') {
          setPlayerWindowOpen(true);
          sendStateToPlayer();
          sendMaskToPlayer(true);
        } else if (message.type === 'PLAYER_VIEWPORT') {
          setPlayerViewport(message.payload);
        } else if (message.type === 'PLAYER_CLOSED') {
          setPlayerWindowOpen(false);
          setPlayerViewport(null);
        }
      }
    });

    syncChannelRef.current = channel;

    if (isPlayerView && channel) {
      const sendViewport = () => {
        channel.postMessage({
          type: 'PLAYER_VIEWPORT',
          payload: { width: window.innerWidth, height: window.innerHeight },
        });
      };
      const notifyClosed = () => {
        channel.postMessage({ type: 'PLAYER_CLOSED' });
      };
      channel.postMessage({ type: 'PLAYER_READY' });
      sendViewport();
      window.addEventListener('resize', sendViewport);
      window.addEventListener('beforeunload', notifyClosed);
      return () => {
        window.removeEventListener('resize', sendViewport);
        window.removeEventListener('beforeunload', notifyClosed);
        channel.close();
        syncChannelRef.current = null;
      };
    }

    return () => {
      channel?.close();
      syncChannelRef.current = null;
    };
  }, [isPlayerView, setPlayerViewport]);

  useEffect(() => {
    if (isPlayerView) return;
    sendStateToPlayer();
  }, [
    isPlayerView,
    imageUrl,
    dimensions,
    playerCamera,
    computedScale,
    isPlayerFlipped,
    fogType,
    fogColor,
    fogPatternScale,
  ]);

  useEffect(() => {
    if (isPlayerView || pingTriggerId === 0) return;
    syncChannelRef.current?.postMessage({
      type: 'SYNC_PING',
      payload: { pingConfig: usePingStore.getState().pingConfig },
    });
  }, [isPlayerView, pingTriggerId]);

  useEffect(() => {
    if (!imageUrl || isPlayerView) return;

    const syncPan = () => {
      const currentPan = useVisorStore.getState().pan;
      const clamped = clampPan(currentPan, scaledDimensions, {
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
  }, [imageUrl, scaledDimensions.width, scaledDimensions.height, isOpen, orientation, horizontalSide, verticalSide, setPan]);

  useEffect(() => {
    setFogCanvas(fogCanvasRef.current);
    return () => setFogCanvas(null);
  }, [imageUrl, setFogCanvas]);

  const applyMaskToFogCanvas = () => {
    const fogCanvas = fogCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    const styledCanvas = styledFogCanvasRef.current;
    if (!fogCanvas || !maskCanvas || !styledCanvas) return;

    const fogCtx = fogCanvas.getContext('2d');
    if (!fogCtx) return;

    fogCtx.save();
    fogCtx.globalCompositeOperation = 'source-over';
    fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height);
    fogCtx.drawImage(styledCanvas, 0, 0);
    fogCtx.globalCompositeOperation = 'destination-in';
    fogCtx.drawImage(maskCanvas, 0, 0);
    fogCtx.restore();
  };

  const loadMaskDataUrl = (dataUrl) => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas || !dataUrl) return;
    const img = new Image();
    img.onload = () => {
      const maskCtx = maskCanvas.getContext('2d');
      if (!maskCtx) return;
      maskCtx.save();
      maskCtx.globalCompositeOperation = 'source-over';
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      maskCtx.drawImage(img, 0, 0, maskCanvas.width, maskCanvas.height);
      maskCtx.restore();
      applyMaskToFogCanvas();
    };
    img.src = dataUrl;
  };

  useEffect(() => {
    if (!imageUrl || dimensions.width === 0 || dimensions.height === 0) return;

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = dimensions.width;
    maskCanvas.height = dimensions.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, dimensions.width, dimensions.height);
    }
    maskCanvasRef.current = maskCanvas;
    setMaskCanvas(maskCanvas);

    const styledCanvas = document.createElement('canvas');
    styledCanvas.width = dimensions.width;
    styledCanvas.height = dimensions.height;
    fillFogLayer(styledCanvas, {
      type: fogType,
      color: fogColor,
      opacity: fogOpacity,
      patternScale: fogPatternScale,
    });
    styledFogCanvasRef.current = styledCanvas;

    if (pendingFogDataUrl) {
      loadMaskDataUrl(pendingFogDataUrl);
      setPendingFogDataUrl(null);
    } else {
      applyMaskToFogCanvas();
    }
  }, [imageUrl, dimensions.width, dimensions.height]);

  useEffect(() => {
    if (!imageUrl || !fogCanvasRef.current || !maskCanvasRef.current) return;
    if (pendingFogDataUrl) {
      loadMaskDataUrl(pendingFogDataUrl);
      setPendingFogDataUrl(null);
      return;
    }

    if (styledFogCanvasRef.current) {
      fillFogLayer(styledFogCanvasRef.current, {
        type: fogType,
        color: fogColor,
        opacity: fogOpacity,
        patternScale: fogPatternScale,
      });
    }
    applyMaskToFogCanvas();
  }, [fogType, fogColor, fogOpacity, fogPatternScale, pendingFogDataUrl, setPendingFogDataUrl]);

  const drawPlayerCursor = (pos) => {
    const canvas = uiCanvasRef.current;
    if (!canvas || !isPlayerView) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!pos) return;

    ctx.save();
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.stroke();
    ctx.restore();
  };

  const drawUiOverlay = (cursorPos) => {
    const canvas = uiCanvasRef.current;
    if (!canvas || isPlayerView) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (playerViewport && frameWidth > 0 && frameHeight > 0) {
      const fx = playerCamera.x;
      const fy = playerCamera.y;
      const corner = Math.min(24, frameWidth / 4, frameHeight / 4);

      ctx.save();
      ctx.strokeStyle = 'rgba(100, 180, 255, 0.85)';
      ctx.lineWidth = 5;
      ctx.strokeRect(fx, fy, frameWidth, frameHeight);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx, fy + corner);
      ctx.lineTo(fx, fy);
      ctx.lineTo(fx + corner, fy);
      ctx.moveTo(fx + frameWidth - corner, fy);
      ctx.lineTo(fx + frameWidth, fy);
      ctx.lineTo(fx + frameWidth, fy + corner);
      ctx.moveTo(fx + frameWidth, fy + frameHeight - corner);
      ctx.lineTo(fx + frameWidth, fy + frameHeight);
      ctx.lineTo(fx + frameWidth - corner, fy + frameHeight);
      ctx.moveTo(fx + corner, fy + frameHeight);
      ctx.lineTo(fx, fy + frameHeight);
      ctx.lineTo(fx, fy + frameHeight - corner);
      ctx.stroke();
      ctx.restore();
    }

    if (isPaintTool && cursorPos) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cursorPos.x, cursorPos.y, activeRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    drawUiOverlay(cursorPosRef.current);
  }, [
    isPaintTool,
    playerViewport,
    playerCamera.x,
    playerCamera.y,
    frameWidth,
    frameHeight,
    dimensions.width,
    dimensions.height,
    activeRadius,
  ]);

  const isNearFrameBorder = (pos) => {
    if (
      activeTool !== 'none' ||
      !isPlayerWindowOpen ||
      !playerViewport ||
      frameWidth <= 0 ||
      frameHeight <= 0
    ) {
      return false;
    }
    const margin = 12;
    const fx = playerCamera.x;
    const fy = playerCamera.y;
    const inOuterX = pos.x >= fx - margin && pos.x <= fx + frameWidth + margin;
    const inOuterY = pos.y >= fy - margin && pos.y <= fy + frameHeight + margin;
    if (!inOuterX || !inOuterY) return false;

    const nearLeft = Math.abs(pos.x - fx) <= margin;
    const nearRight = Math.abs(pos.x - (fx + frameWidth)) <= margin;
    const nearTop = Math.abs(pos.y - fy) <= margin;
    const nearBottom = Math.abs(pos.y - (fy + frameHeight)) <= margin;
    return nearLeft || nearRight || nearTop || nearBottom;
  };

  const getStageCoords = (event) => ({
    x: (event.clientX - pan.x) / dmZoom,
    y: (event.clientY - pan.y) / dmZoom,
  });

  const eraseOnCanvas = (canvas, x, y, prevPos) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x, y, activeRadius, 0, Math.PI * 2);
    ctx.fill();

    if (prevPos) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = activeDiameter;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prevPos.x, prevPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const eraseAt = (x, y, prevPos) => {
    eraseOnCanvas(fogCanvasRef.current, x, y, prevPos);
    eraseOnCanvas(maskCanvasRef.current, x, y, prevPos);
    sendMaskToPlayer(false);
  };

  const brushAt = (x, y, prevPos) => {
    const maskCanvas = maskCanvasRef.current;
    const fogCanvas = fogCanvasRef.current;
    const styledCanvas = styledFogCanvasRef.current;
    if (!maskCanvas || !fogCanvas || !styledCanvas) return;

    const maskCtx = maskCanvas.getContext('2d');
    if (maskCtx) {
      maskCtx.save();
      maskCtx.globalCompositeOperation = 'source-over';
      maskCtx.fillStyle = '#000000';
      maskCtx.beginPath();
      maskCtx.arc(x, y, activeRadius, 0, Math.PI * 2);
      maskCtx.fill();
      if (prevPos) {
        maskCtx.strokeStyle = '#000000';
        maskCtx.lineWidth = activeDiameter;
        maskCtx.lineCap = 'round';
        maskCtx.beginPath();
        maskCtx.moveTo(prevPos.x, prevPos.y);
        maskCtx.lineTo(x, y);
        maskCtx.stroke();
      }
      maskCtx.restore();
    }

    const fogCtx = fogCanvas.getContext('2d');
    if (fogCtx) {
      fogCtx.save();
      fogCtx.globalCompositeOperation = 'source-over';
      fogCtx.clearRect(0, 0, fogCanvas.width, fogCanvas.height);
      fogCtx.drawImage(styledCanvas, 0, 0);
      fogCtx.globalCompositeOperation = 'destination-in';
      fogCtx.drawImage(maskCanvas, 0, 0);
      fogCtx.restore();
    }
    sendMaskToPlayer(false);
  };

  const handlePointerDown = (event) => {
    if (!imageUrl || isPlayerView) return;

    if (isPaintTool) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
      const pos = getStageCoords(event);
      lastErasePosRef.current = pos;
      cursorPosRef.current = pos;
      if (isBrushMode) {
        brushAt(pos.x, pos.y, null);
      } else {
        eraseAt(pos.x, pos.y, null);
      }
      drawUiOverlay(pos);
      return;
    }

    if (activeTool === 'none' && isNearFrameBorder(getStageCoords(event))) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDraggingFrame(true);
      const pos = getStageCoords(event);
      frameDragStartRef.current = {
        x: pos.x - playerCamera.x,
        y: pos.y - playerCamera.y,
      };
      return;
    }

    if (!isPanMode) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX - pan.x,
      y: event.clientY - pan.y,
    };
  };

  const handlePointerMove = (event) => {
    if (isPlayerView) return;

    if (isPlayerWindowOpen && imageUrl) {
      syncChannelRef.current?.postMessage({
        type: 'SYNC_CURSOR',
        payload: getStageCoords(event),
      });
    }

    if (isPaintTool && imageUrl) {
      const pos = getStageCoords(event);
      cursorPosRef.current = pos;
      drawUiOverlay(pos);
      if (isDragging) {
        if (isBrushMode) {
          brushAt(pos.x, pos.y, lastErasePosRef.current);
        } else {
          eraseAt(pos.x, pos.y, lastErasePosRef.current);
        }
        lastErasePosRef.current = pos;
      }
      return;
    }

    if (isDraggingFrame) {
      const pos = getStageCoords(event);
      setPlayerCamera(
        clampCamera({
          x: pos.x - frameDragStartRef.current.x,
          y: pos.y - frameDragStartRef.current.y,
        })
      );
      return;
    }

    if (activeTool === 'none' && imageUrl) {
      setIsHoveringFrame(isNearFrameBorder(getStageCoords(event)));
    } else if (isHoveringFrame) {
      setIsHoveringFrame(false);
    }

    if (!isDragging || !isPanMode) return;
    const nextPan = {
      x: event.clientX - dragStartRef.current.x,
      y: event.clientY - dragStartRef.current.y,
    };
    setPan(clampPan(nextPan, scaledDimensions, toolbarState));
  };

  const handlePointerUp = (event) => {
    if (isDraggingFrame) {
      event.currentTarget.releasePointerCapture(event.pointerId);
      setIsDraggingFrame(false);
      return;
    }
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
    lastErasePosRef.current = null;
    if (isPaintTool) {
      sendMaskToPlayer(true);
    }
  };

  const handlePointerLeave = () => {
    cursorPosRef.current = null;
    drawUiOverlay(null);
    if (isPlayerWindowOpen && !isPlayerView) {
      syncChannelRef.current?.postMessage({
        type: 'SYNC_CURSOR',
        payload: null,
      });
    }
  };

  if (!imageUrl) {
    return (
      <section className="visor visor--empty" aria-label="Map Visor">
        <p className="visor__placeholder">Sin imagen cargada</p>
      </section>
    );
  }

  return (
    <section
      className={`visor ${isPanMode || isHoveringFrame ? 'visor--pan' : ''} ${
        isDragging || isDraggingFrame ? 'visor--dragging' : ''
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      aria-label="Map Visor"
    >
      <div
        className={`visor__stage ${
          !isDragging && !isDraggingFrame ? 'visor__stage--animated' : ''
        }`}
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
          transformOrigin: '0 0',
          transform: isPlayerView
            ? `translate(${pan.x}px, ${pan.y}px) scale(${playerScale})`
            : `translate(${pan.x}px, ${pan.y}px) scale(${dmZoom})`,
        }}
      >
        <img
          src={imageUrl}
          alt="Map background"
          className="visor__layer visor__layer--background"
          draggable={false}
        />
        <canvas
          ref={fogCanvasRef}
          className="visor__layer visor__layer--fog"
          width={dimensions.width}
          height={dimensions.height}
        />
        <canvas
          ref={uiCanvasRef}
          className="visor__layer visor__layer--ui"
          width={dimensions.width}
          height={dimensions.height}
        />
      </div>
    </section>
  );
}
