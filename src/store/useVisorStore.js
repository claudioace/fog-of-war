import { create } from 'zustand';

export const MAX_VISOR_SIZE = 2500;

export const useVisorStore = create((set) => ({
  imageUrl: null,
  imageName: null,
  dimensions: { width: 0, height: 0 },
  activeTool: 'none', // 'none' | 'pan' | 'eraser' | 'brush'
  pan: { x: 0, y: 0 },
  eraserSizePercent: 5,
  brushSizePercent: 5,
  playerViewport: null,
  isPlayerWindowOpen: false,
  setImage: (imageUrl, dimensions, imageName = null) =>
    set({ imageUrl, imageName, dimensions, pan: { x: 0, y: 0 } }),
  toggleTool: (tool) =>
    set((state) => ({
      activeTool: state.activeTool === tool ? 'none' : tool,
    })),
  setPan: (pan) => set({ pan }),
  setEraserSizePercent: (eraserSizePercent) => set({ eraserSizePercent }),
  setBrushSizePercent: (brushSizePercent) => set({ brushSizePercent }),
  setPlayerViewport: (playerViewport) => set({ playerViewport }),
  setPlayerWindowOpen: (isPlayerWindowOpen) => set({ isPlayerWindowOpen }),
}));
