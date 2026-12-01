import { isNoteEmpty, type Note } from '@/features/notes/model';

/** Notes grouped by their calendar day. Only live notes with something written in them. */
export function notesByDay(notes: Note[]): Map<string, Note[]> {
  const days = new Map<string, Note[]>();
  for (const note of notes) {
    if (note.date === null || note.deletedAt !== null || isNoteEmpty(note)) continue;
    const list = days.get(note.date);
    if (list) list.push(note);
    else days.set(note.date, [note]);
  }
  // Within a day: pinned first, then the most recently changed.
  for (const list of days.values()) {
    list.sort((a, b) => (a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : b.updatedAt - a.updatedAt));
  }
  return days;
}

/** The distinct colours of a day's notes, in order, at most `max` of them: the ring around the date is drawn from these. */
export function ringColors(notes: Note[], max = 4): Note['color'][] {
  const seen: Note['color'][] = [];
  for (const n of notes) if (!seen.includes(n.color)) seen.push(n.color);
  return seen.slice(0, max);
}

/** Days that have notes, earliest first. */
export function sortedDays(days: Map<string, Note[]>): string[] {
  return [...days.keys()].sort();
}
