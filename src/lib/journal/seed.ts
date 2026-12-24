import type { Book, Entry } from "./types";

export const SAMPLE_BOOK_IDS = {
  imitation: "sample-book-imitation",
  presence: "sample-book-presence",
  gita: "sample-book-gita",
  cloud: "sample-book-cloud",
} as const;

export const SAMPLE_ENTRY_IDS = ["sample-entry-1", "sample-entry-2", "sample-entry-3"] as const;

export function makeSeed(now = new Date()): { books: Book[]; entries: Entry[] } {
  const at = (daysAgo: number, hour: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, 12, 0, 0);
    return d.toISOString();
  };

  const books: Book[] = [
    {
      id: SAMPLE_BOOK_IDS.imitation,
      title: "The Imitation of Christ",
      author: "Thomas à Kempis",
      tradition: "Christian classic",
      status: "reading",
      currentPage: 42,
      totalPages: 240,
      addedAt: at(18, 9),
    },
    {
      id: SAMPLE_BOOK_IDS.presence,
      title: "The Practice of the Presence of God",
      author: "Brother Lawrence",
      tradition: "Contemplative",
      status: "reading",
      currentPage: 28,
      totalPages: 96,
      addedAt: at(12, 9),
    },
    {
      id: SAMPLE_BOOK_IDS.cloud,
      title: "The Cloud of Unknowing",
      author: "Anonymous",
      tradition: "Contemplative",
      status: "queued",
      currentPage: 0,
      totalPages: 160,
      addedAt: at(6, 9),
    },
    {
      id: SAMPLE_BOOK_IDS.gita,
      title: "Bhagavad Gita",
      author: "Traditional",
      tradition: "Hindu",
      status: "finished",
      currentPage: 180,
      totalPages: 180,
      addedAt: at(40, 9),
    },
  ];

  const entries: Entry[] = [
    {
      id: SAMPLE_ENTRY_IDS[0],
      bookId: SAMPLE_BOOK_IDS.imitation,
      createdAt: at(3, 7),
      reference: "Book I, ch. 2",
      lectio: "A short chapter on knowing yourself before trying to correct anyone else.",
      meditation: "The line that stayed was the warning against a busy mind that never sits still long enough to hear anything.",
      prayer: "Quiet the need to be impressive. Let the next hour be ordinary and attentive.",
      word: "stillness",
    },
    {
      id: SAMPLE_ENTRY_IDS[1],
      bookId: SAMPLE_BOOK_IDS.presence,
      createdAt: at(1, 21),
      reference: "Second conversation",
      lectio: "Lawrence describes turning small kitchen tasks into a way of remaining with God.",
      meditation: "I keep separating “spiritual time” from the rest of the day. The practice he describes refuses that split.",
      prayer: "Meet me in the next ordinary task, not only when I sit down with a book.",
      word: "presence",
    },
    {
      id: SAMPLE_ENTRY_IDS[2],
      bookId: SAMPLE_BOOK_IDS.gita,
      createdAt: at(9, 6),
      reference: "Chapter 2",
      lectio: "Arjuna is told to act without clinging to the fruit of the action.",
      meditation: "I noticed how often my reading itself becomes a project: pages finished, insight collected.",
      prayer: "Let the reading be the practice, not a score I keep.",
      word: "unclinging",
    },
  ];

  return { books, entries };
}
