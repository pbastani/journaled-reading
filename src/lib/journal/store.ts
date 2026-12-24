import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { makeSeed, SAMPLE_ENTRY_IDS } from "./seed";
import type { Book, BookDraft, Entry, EntryDraft } from "./types";

type JournalState = {
  books: Book[];
  entries: Entry[];
  seeded: boolean;
  addBook: (draft: BookDraft) => string;
  updateBook: (id: string, patch: Partial<BookDraft>) => void;
  removeBook: (id: string) => void;
  addEntry: (draft: EntryDraft) => string;
  removeEntry: (id: string) => void;
  clearSamples: () => void;
};

function id() {
  return crypto.randomUUID();
}

export const useJournal = create<JournalState>()(
  persist(
    (set, get) => ({
      books: [],
      entries: [],
      seeded: false,
      addBook: (draft) => {
        const book: Book = {
          ...draft,
          id: id(),
          addedAt: new Date().toISOString(),
          currentPage: clampPage(draft.currentPage, draft.totalPages),
          totalPages: Math.max(0, Math.round(draft.totalPages)),
        };
        set({ books: [book, ...get().books] });
        return book.id;
      },
      updateBook: (bookId, patch) => {
        set({
          books: get().books.map((book) => {
            if (book.id !== bookId) return book;
            const next = { ...book, ...patch };
            next.totalPages = Math.max(0, Math.round(next.totalPages));
            next.currentPage = clampPage(next.currentPage, next.totalPages);
            if (next.totalPages > 0 && next.currentPage >= next.totalPages && next.status === "reading") {
              next.status = "finished";
            }
            return next;
          }),
        });
      },
      removeBook: (bookId) => {
        set({
          books: get().books.filter((book) => book.id !== bookId),
          entries: get().entries.filter((entry) => entry.bookId !== bookId),
        });
      },
      addEntry: (draft) => {
        const entry: Entry = {
          ...draft,
          id: id(),
          createdAt: new Date().toISOString(),
          reference: draft.reference.trim(),
          lectio: draft.lectio.trim(),
          meditation: draft.meditation.trim(),
          prayer: draft.prayer.trim(),
          word: draft.word.trim(),
        };
        set({ entries: [entry, ...get().entries] });
        return entry.id;
      },
      removeEntry: (entryId) => {
        set({ entries: get().entries.filter((entry) => entry.id !== entryId) });
      },
      clearSamples: () => {
        const sampleIds = new Set<string>(SAMPLE_ENTRY_IDS);
        set({
          entries: get().entries.filter((entry) => !sampleIds.has(entry.id)),
        });
      },
    }),
    {
      name: "journaled-reading",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export function ensureSeed() {
  const state = useJournal.getState();
  if (state.seeded || state.books.length > 0 || state.entries.length > 0) {
    if (!state.seeded) useJournal.setState({ seeded: true });
    return;
  }
  const seed = makeSeed();
  useJournal.setState({ books: seed.books, entries: seed.entries, seeded: true });
}

function clampPage(current: number, total: number) {
  const page = Math.max(0, Math.round(current));
  if (total <= 0) return page;
  return Math.min(page, Math.round(total));
}

export function progressOf(book: Book) {
  if (book.totalPages <= 0) return book.status === "finished" ? 1 : 0;
  return Math.min(1, book.currentPage / book.totalPages);
}

export function readingStreak(entries: Entry[], now = new Date()) {
  const days = new Set(entries.map((entry) => localDay(new Date(entry.createdAt))));
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(localDay(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(localDay(cursor))) return 0;
  }
  let count = 0;
  while (days.has(localDay(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function hasSampleEntries(entries: Entry[]) {
  const sampleIds = new Set<string>(SAMPLE_ENTRY_IDS);
  return entries.some((entry) => sampleIds.has(entry.id));
}
