import { create } from 'zustand';

export const MAX_TOOL_GROUPS = 10;

export const useToolGroupsStore = create((set) => ({
  isModalOpen: false,
  configuringGroupId: null,
  nextZIndex: 260,
  groups: [],
  selectedGroupId: null,

  toggleModal: () =>
    set((state) => ({
      isModalOpen: !state.isModalOpen,
      configuringGroupId: state.isModalOpen ? null : state.configuringGroupId,
    })),
  setModalOpen: (isModalOpen) =>
    set((state) => ({
      isModalOpen,
      configuringGroupId: isModalOpen ? state.configuringGroupId : null,
    })),
  toggleGroupConfig: (id) =>
    set((state) => ({
      configuringGroupId: state.configuringGroupId === id ? null : id,
    })),
  closeGroupConfig: () => set({ configuringGroupId: null }),

  createGroup: ({ name, rows, cols }) =>
    set((state) => {
      if (state.groups.length >= MAX_TOOL_GROUPS) return state;
      const trimmedName = name.trim();
      if (!trimmedName) return state;

      const newGroup = {
        id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: trimmedName,
        rows: Math.max(1, Math.min(6, Number(rows) || 2)),
        cols: Math.max(1, Math.min(6, Number(cols) || 2)),
        isActive: true,
        zIndex: state.nextZIndex,
        items: [],
      };

      return {
        groups: [...state.groups, newGroup],
        selectedGroupId: newGroup.id,
        nextZIndex: state.nextZIndex + 1,
        configuringGroupId: newGroup.id,
      };
    }),

  deleteGroup: (id) =>
    set((state) => ({
      groups: state.groups.filter((group) => group.id !== id),
      selectedGroupId:
        state.selectedGroupId === id ? null : state.selectedGroupId,
    })),

  toggleGroupActive: (id) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id === id ? { ...group, isActive: !group.isActive } : group
      ),
      selectedGroupId: id,
    })),

  bringGroupToFront: (id) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id === id ? { ...group, zIndex: state.nextZIndex } : group
      ),
      nextZIndex: state.nextZIndex + 1,
      selectedGroupId: id,
    })),

  selectGroup: (id) => set({ selectedGroupId: id }),

  setGroups: (groups) =>
    set({
      groups: Array.isArray(groups)
        ? groups.slice(0, MAX_TOOL_GROUPS).map((group) => ({
            ...group,
            isActive: false,
          }))
        : [],
      selectedGroupId: null,
      configuringGroupId: null,
    }),
}));
