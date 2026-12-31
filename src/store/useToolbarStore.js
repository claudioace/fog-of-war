import { create } from 'zustand';

export const TOOLBAR_TOTAL_CELLS = 14;
export const TOOLBAR_CONFIG_CELL_INDEX = 13;

const DEFAULT_TOOLBAR_ITEMS = [
  { toolId: 'rotateToolbar', cellIndex: 0 },
  { toolId: 'flipToolbarSide', cellIndex: 1 },
  { toolId: 'loadMap', cellIndex: 2 },
  { toolId: 'pan', cellIndex: 3 },
  { toolId: 'eraser', cellIndex: 4 },
  { toolId: 'brush', cellIndex: 5 },
  { toolId: 'zoom', cellIndex: 6 },
  { toolId: 'ping', cellIndex: 7 },
  { toolId: 'saveSession', cellIndex: 8 },
  { toolId: 'loadSession', cellIndex: 9 },
  { toolId: 'fogSettings', cellIndex: 10 },
  { toolId: 'playerScreen', cellIndex: 11 },
  { toolId: 'toolGroups', cellIndex: 12 },
  { toolId: 'configureToolbar', cellIndex: 13 },
];

export const useToolbarStore = create((set) => ({
  isOpen: true,
  orientation: 'horizontal', // 'horizontal' | 'vertical'
  horizontalSide: 'top', // 'top' | 'bottom'
  verticalSide: 'left', // 'left' | 'right'
  isConfiguring: false,
  items: DEFAULT_TOOLBAR_ITEMS,
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  toggleConfiguring: () =>
    set((state) => ({ isConfiguring: !state.isConfiguring })),
  setConfiguring: (isConfiguring) => set({ isConfiguring }),
  setItems: (items) => set({ items }),
  addToolToToolbar: (toolId, targetCellIndex = null) =>
    set((state) => {
      if (state.items.some((item) => item.toolId === toolId)) return state;
      const occupied = new Set(state.items.map((item) => item.cellIndex));
      let cellIndex = targetCellIndex;
      if (
        cellIndex === null ||
        cellIndex === undefined ||
        cellIndex < 0 ||
        cellIndex >= TOOLBAR_TOTAL_CELLS ||
        occupied.has(cellIndex)
      ) {
        cellIndex = Array.from(
          { length: TOOLBAR_TOTAL_CELLS },
          (_, i) => i
        ).find((i) => !occupied.has(i));
      }
      if (cellIndex === undefined) return state;
      return { items: [...state.items, { toolId, cellIndex }] };
    }),
  moveToolInToolbar: (toolId, targetCellIndex) =>
    set((state) => {
      if (
        targetCellIndex < 0 ||
        targetCellIndex >= TOOLBAR_TOTAL_CELLS
      ) {
        return state;
      }
      const isOccupied = state.items.some(
        (item) => item.cellIndex === targetCellIndex && item.toolId !== toolId
      );
      if (isOccupied) return state;
      return {
        items: state.items.map((item) =>
          item.toolId === toolId ? { ...item, cellIndex: targetCellIndex } : item
        ),
      };
    }),
  removeToolFromToolbar: (toolId) =>
    set((state) => {
      if (toolId === 'configureToolbar') return state;
      return {
        items: state.items.filter((item) => item.toolId !== toolId),
      };
    }),
  toggleOrientation: () =>
    set((state) => ({
      orientation: state.orientation === 'horizontal' ? 'vertical' : 'horizontal',
    })),
  toggleSide: () =>
    set((state) =>
      state.orientation === 'horizontal'
        ? { horizontalSide: state.horizontalSide === 'top' ? 'bottom' : 'top' }
        : { verticalSide: state.verticalSide === 'left' ? 'right' : 'left' }
    ),
}));
