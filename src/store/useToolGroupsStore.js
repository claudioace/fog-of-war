import { create } from 'zustand';

export const MAX_TOOL_GROUPS = 10;
const BASE_GROUP_Z_INDEX = 260;

function normalizeGroupZIndexes(groups, frontId = null) {
  const ordered = [...groups].sort((a, b) => {
    if (a.id === frontId) return 1;
    if (b.id === frontId) return -1;
    return (a.zIndex ?? BASE_GROUP_Z_INDEX) - (b.zIndex ?? BASE_GROUP_Z_INDEX);
  });

  const zMap = new Map(
    ordered.map((g, index) => [g.id, BASE_GROUP_Z_INDEX + index])
  );

  return groups.map((g) => ({
    ...g,
    zIndex: zMap.get(g.id) ?? BASE_GROUP_Z_INDEX,
  }));
}

export const useToolGroupsStore = create((set) => ({
  isModalOpen: false,
  configuringGroupId: null,
  nextZIndex: 260,
  groups: [],
  selectedGroupId: null,
  dragState: null,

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
        position: {
          x: 240 + state.groups.length * 24,
          y: 90 + state.groups.length * 24,
        },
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
    set((state) => {
      const normalized = normalizeGroupZIndexes(state.groups, id);
      return {
        groups: normalized,
        nextZIndex: BASE_GROUP_Z_INDEX + normalized.length,
        selectedGroupId: id,
      };
    }),

  selectGroup: (id) => set({ selectedGroupId: id }),

  updateGroupPosition: (id, position) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id === id ? { ...group, position } : group
      ),
    })),

  setDragState: (dragState) => set({ dragState }),

  removeToolFromGroup: (groupId, toolId) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id === groupId
          ? {
              ...group,
              items: (group.items || []).filter(
                (item) => item.toolId !== toolId
              ),
            }
          : group
      ),
    })),

  moveToolInGroup: (groupId, toolId, targetCellIndex) =>
    set((state) => ({
      groups: state.groups.map((group) => {
        if (group.id !== groupId) return group;
        const items = group.items || [];
        const maxToolCells = group.rows * group.cols - 1;
        if (targetCellIndex < 0 || targetCellIndex >= maxToolCells) return group;
        if (items.some((item) => item.cellIndex === targetCellIndex)) {
          return group;
        }
        return {
          ...group,
          items: items.map((item) =>
            item.toolId === toolId
              ? { ...item, cellIndex: targetCellIndex }
              : item
          ),
        };
      }),
    })),

  addToolToGroup: (groupId, toolId, preferredCellIndex = null) =>
    set((state) => ({
      groups: state.groups.map((group) => {
        if (group.id !== groupId) return group;
        const items = group.items || [];
        if (items.some((item) => item.toolId === toolId)) return group;

        const maxToolCells = group.rows * group.cols - 1;
        if (items.length >= maxToolCells) return group;

        const occupied = new Set(items.map((item) => item.cellIndex));
        let targetIndex = preferredCellIndex;

        if (
          targetIndex === null ||
          targetIndex < 0 ||
          targetIndex >= maxToolCells ||
          occupied.has(targetIndex)
        ) {
          targetIndex = -1;
          for (let i = 0; i < maxToolCells; i++) {
            if (!occupied.has(i)) {
              targetIndex = i;
              break;
            }
          }
        }

        if (targetIndex === -1) return group;

        return {
          ...group,
          items: [...items, { toolId, cellIndex: targetIndex }],
        };
      }),
    })),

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
