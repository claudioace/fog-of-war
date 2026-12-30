import { create } from 'zustand';

export const MAX_VISOR_SIZE = 2500;

export const useVisorStore = create((set) => ({
  imageUrl: null,
  imageName: null,
  dimensions: { width: 0, height: 0 },
  pendingSessionMap: null,
  activeTool: 'none', // 'none' | 'pan' | 'eraser' | 'brush' | 'zoom'
  pan: { x: 0, y: 0 },
  zoomPercent: 100,
  eraserSizePercent: 5,
  brushSizePercent: 5,
  playerViewport: null,
  playerCamera: { x: 0, y: 0 },
  playerScale: 1,
  isPlayerWindowOpen: false,
  isPlayerFlipped: false,
  setImage: (imageUrl, dimensions, imageName = null) =>
    set({ imageUrl, imageName, dimensions, pan: { x: 0, y: 0 } }),
  setPendingSessionMap: (pendingSessionMap) => set({ pendingSessionMap }),
  toggleTool: (tool) =>
    set((state) => ({
      activeTool: state.activeTool === tool ? 'none' : tool,
    })),
  setPan: (pan) => set({ pan }),
  setEraserSizePercent: (eraserSizePercent) => set({ eraserSizePercent }),
  setBrushSizePercent: (brushSizePercent) => set({ brushSizePercent }),
  setZoomPercent: (zoomPercent) =>
    set({
      zoomPercent: Math.min(300, Math.max(10, Math.round(zoomPercent * 10) / 10)),
    }),
  setPlayerViewport: (playerViewport) => set({ playerViewport }),
  setPlayerCamera: (playerCamera) => set({ playerCamera }),
  setPlayerScale: (playerScale) => set({ playerScale }),
  setPlayerWindowOpen: (isPlayerWindowOpen) => set({ isPlayerWindowOpen }),
  togglePlayerFlipped: () =>
    set((state) => ({ isPlayerFlipped: !state.isPlayerFlipped })),
}));
