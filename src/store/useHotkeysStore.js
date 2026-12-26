import { create } from 'zustand';

export const useHotkeysStore = create(() => ({
  hotkeys: {
    rotateToolbar: null,
    flipToolbarSide: null,
    loadMap: null,
    pan: null,
    eraser: null,
    brush: null,
    zoom: null,
    ping: null,
    saveSession: null,
    loadSession: null,
    settings: null,
    playerScreen: null,
    flipPlayer: null,
    toolGroups: null,
  },
}));
