import { create } from 'zustand';

const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta']);
const IGNORED_KEYS = new Set([
  'CapsLock',
  'Tab',
  'Escape',
  'Dead',
  'Unidentified',
]);
const BLOCKED_COMBOS = new Set([
  'Alt+F4',
  'Ctrl+W',
  'Ctrl+Q',
  'Ctrl+R',
  'F5',
]);

export function parseKeyboardEventToHotkey(event) {
  if (event.metaKey) return null;

  const modCount =
    (event.ctrlKey ? 1 : 0) +
    (event.altKey ? 1 : 0) +
    (event.shiftKey ? 1 : 0);

  if (modCount > 1) return null;
  if (MODIFIER_KEYS.has(event.key) || IGNORED_KEYS.has(event.key)) return null;

  const keyLabel =
    event.key === ' '
      ? 'Space'
      : event.key.length === 1
      ? event.key.toUpperCase()
      : event.key;

  let modifier = null;
  if (event.ctrlKey) modifier = 'Ctrl';
  else if (event.altKey) modifier = 'Alt';
  else if (event.shiftKey) modifier = 'Shift';

  const combo = modifier ? `${modifier}+${keyLabel}` : keyLabel;
  if (BLOCKED_COMBOS.has(combo)) return null;

  return combo;
}

export function formatHotkeyDisplay(combo) {
  if (!combo) return '';
  const plusIndex = combo.indexOf('+');
  if (plusIndex > 0) {
    const mod = combo.slice(0, plusIndex);
    const key = combo.slice(plusIndex + 1);
    return `[${mod}] + [${key}]`;
  }
  return `[${combo}]`;
}

export const useHotkeysStore = create((set) => ({
  isModalOpen: false,
  setModalOpen: (isModalOpen) => set({ isModalOpen }),
  toggleModalOpen: () =>
    set((state) => ({ isModalOpen: !state.isModalOpen })),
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
    fogSettings: null,
    pingSettings: null,
    playerScreen: null,
    flipPlayer: null,
    toolGroups: null,
    configureToolbar: null,
    resetFog: null,
    hotkeys: null,
  },
  wheelHotkeys: {
    zoom: null, // null | 'wheel' | 'Ctrl+wheel' | 'Alt+wheel' | 'Shift+wheel'
    eraser: null,
    brush: null,
  },
  setHotkey: (toolId, combo) =>
    set((state) => ({
      hotkeys: { ...state.hotkeys, [toolId]: combo },
    })),
  clearHotkey: (toolId) =>
    set((state) => ({
      hotkeys: { ...state.hotkeys, [toolId]: null },
    })),
  setWheelHotkey: (toolId, wheelCombo) =>
    set((state) => ({
      wheelHotkeys: { ...state.wheelHotkeys, [toolId]: wheelCombo },
    })),
}));
