import { create } from 'zustand';

export const DEFAULT_PING_CONFIG = {
  initialRadius: 1200, // Initial circle radius in px (or screen-sized)
  ringCount: 3, // Number of shrinking rings
  durationMs: 1200, // Total animation duration in ms
  speed: 1, // Animation speed multiplier
  lineWidth: 20, // Circle stroke thickness in px
  color: '#ffffff', // Circle color
};

export const usePingStore = create((set) => ({
  pingConfig: DEFAULT_PING_CONFIG,
  pingTriggerId: 0,
  remoteCursor: null,
  isSettingsOpen: false,
  toggleSettingsOpen: () =>
    set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  triggerPing: () => set((state) => ({ pingTriggerId: state.pingTriggerId + 1 })),
  setRemoteCursor: (remoteCursor) => set({ remoteCursor }),
  updatePingConfig: (partialConfig) =>
    set((state) => ({
      pingConfig: { ...state.pingConfig, ...partialConfig },
    })),
}));
