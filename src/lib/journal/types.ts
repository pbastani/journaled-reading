export const TRADITIONS = [
  "Scripture",
  "Christian classic",
  "Contemplative",
  "Jewish",
  "Islamic",
  "Hindu",
  "Buddhist",
  "Taoist",
  "Other",
] as const;

export type Tradition = (typeof TRADITIONS)[number];

export const STATUSES = ["reading", "finished", "queued"] as const;

export type ReadingStatus = (typeof STATUSES)[number];

export type Book = {
  id: string;
  title: string;
  author: string;
  tradition: Tradition;
  status: ReadingStatus;
  currentPage: number;
  totalPages: number;
  addedAt: string;
};

export type Entry = {
  id: string;
  bookId: string;
  createdAt: string;
  reference: string;
  lectio: string;
  meditation: string;
  prayer: string;
  word: string;
};

export type BookDraft = {
  title: string;
  author: string;
  tradition: Tradition;
  status: ReadingStatus;
  currentPage: number;
  totalPages: number;
};

export type EntryDraft = {
  bookId: string;
  reference: string;
  lectio: string;
  meditation: string;
  prayer: string;
  word: string;
};

export const STATUS_LABEL: Record<ReadingStatus, string> = {
  reading: "Reading",
  finished: "Finished",
  queued: "To read",
};
