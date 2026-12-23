import { create } from 'zustand';

export const MAX_VISOR_SIZE = 2500;

export const useVisorStore = create((set) => ({
  imageUrl: null,
  dimensions: { width: 0, height: 0 },
  activeTool: 'none', // 'none' | 'pan' | 'eraser' | 'fog'
  pan: { x: 0, y: 0 },
  setImage: (imageUrl, dimensions) =>
    set({ imageUrl, dimensions, pan: { x: 0, y: 0 } }),
  toggleTool: (tool) =>
    set((state) => ({
      activeTool: state.activeTool === tool ? 'none' : tool,
    })),
  setPan: (pan) => set({ pan }),
}));
