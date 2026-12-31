import { create } from 'zustand';

export const useFogStore = create((set) => ({
  type: 'clouds', // 'solid' | 'clouds' | 'pattern'
  color: '#000000',
  opacity: 0.5,
  patternScale: 1,
  isSettingsOpen: false,
  fogCanvas: null,
  maskCanvas: null,
  pendingFogDataUrl: null,
  setFogConfig: (partial) => set((state) => ({ ...state, ...partial })),
  setFogCanvas: (fogCanvas) => set({ fogCanvas }),
  setMaskCanvas: (maskCanvas) => set({ maskCanvas }),
  setPendingFogDataUrl: (pendingFogDataUrl) => set({ pendingFogDataUrl }),
  toggleSettingsOpen: () =>
    set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
}));
