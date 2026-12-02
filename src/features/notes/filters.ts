import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NoteColor } from './model';

interface ListFilters {
  /** null = all groups. */
  groupId: string | null;
  color: NoteColor | null;
  setGroupId: (groupId: string | null) => void;
  setColor: (color: NoteColor | null) => void;
}

/** A saved group is a non-empty text; anything else means "all". */
export function parseGroupId(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/**
 * What the lists are filtered by. The chosen group is remembered on this device, so the app opens on the
 * same group next time (a group that no longer exists counts as "all", see NotesPage). The colour filter
 * is only kept while the app is open.
 */
export const useListFilters = create<ListFilters>()(
  persist(
    (set) => ({
      groupId: null,
      color: null,
      setGroupId: (groupId) => set({ groupId }),
      setColor: (color) => set({ color }),
    }),
    {
      name: 'todo.listFilters',
      version: 1,
      partialize: ({ groupId }) => ({ groupId }),
      merge: (persisted, current) => ({
        ...current,
        groupId: parseGroupId((persisted as { groupId?: unknown } | null)?.groupId),
      }),
    },
  ),
);
