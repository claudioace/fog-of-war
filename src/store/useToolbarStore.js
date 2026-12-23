import { create } from 'zustand';

export const useToolbarStore = create((set) => ({
  isOpen: true,
  orientation: 'horizontal', // 'horizontal' | 'vertical'
  horizontalSide: 'top', // 'top' | 'bottom'
  verticalSide: 'left', // 'left' | 'right'
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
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
