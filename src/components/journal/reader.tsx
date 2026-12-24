import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bookmark, BookOpen, Highlighter, Library, PenLine, Search, ScrollText } from "lucide-react";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  deleteNote,
  getChapter,
  saveNote,
  searchJournal,
  setProgress,
  toggleBookmark,
  toggleHighlight,
} from "@/lib/journal/server";

type ChapterMeta = {
  work: string;
  workTitle: string;
  chapter: number;
  chapterTitle: string;
  bookTitle: string;
};
type Verse = {
  id: string;
  work: string;
  workTitle: string;
  book: number;
  chapter: number;
  verse: number;
  bookTitle: string;
  chapterTitle: string;
  body: string;
};
type Note = { id: string; verseId: string; body: string; createdAt: string };
type Hit = {
  kind: "note" | "highlight" | "bookmark";
  id: string;
  verseId: string;
  work: string;
  chapter: number;
  title: string;
  body: string;
  verseBody?: string;
  createdAt?: string;
};

const WORK_ORDER = ["vasishtha", "gita", "dhamma", "tao"];

export function ReaderApp() {
  const { user, isPending } = useCurrentUserState();
  if (isPending || !user) return <Welcome pending={isPending} />;
  return <Journal />;
}

function Welcome({ pending }: { pending: boolean }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-lg place-items-center px-4">
      <div className="text-center">
        <BookOpen className="mx-auto size-8 text-accent" aria-hidden="true" />
        <h1 className="mt-4 font-display text-4xl">Journaled Reading</h1>
        <p className="mt-3 text-muted">
          A shelf for spiritual reading. Sign in to keep a place, a highlight, and a note in each book.
        </p>
        {pending ? (
          <p className="mt-6 text-sm text-muted">Checking your session…</p>
        ) : (
          <Link
            to="/login"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm text-accent-ink"
          >
            <PenLine className="icon-pen size-4" aria-hidden="true" />
            Sign in
          </Link>
        )}
      </div>
    </main>
  );
}

function Journal() {
  const [work, setWork] = useState("vasishtha");
  const [chapter, setChapter] = useState(1);
  const [chapters, setChapters] = useState<ChapterMeta[]>([]);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [highlighted, setHighlighted] = useState<string[]>([]);
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [progressId, setProgressId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [panel, setPanel] = useState<"read" | "search">("read");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "notes" | "highlights" | "bookmarks">("all");
  const [hits, setHits] = useState<Hit[]>([]);
  const [error, setError] = useState("");

  function load(nextWork: string, nextChapter: number) {
    setError("");
    void getChapter({ data: { work: nextWork, chapter: nextChapter } })
      .then((page) => {
        setChapters(page.chapters);
        setVerses(page.verses);
        setHighlighted(page.highlighted);
        setBookmarked(page.bookmarked);
        setNotes(page.notes);
        setProgressId(page.progressVerseId);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not open the text."));
  }

  useEffect(() => {
    load(work, chapter);
  }, [work, chapter]);

  useEffect(() => {
    if (panel !== "search") return;
    const handle = setTimeout(() => {
      void searchJournal({ data: { query, filter } }).then(setHits);
    }, 200);
    return () => clearTimeout(handle);
  }, [panel, query, filter]);

  const works = useMemo(() => {
    const map = new Map<string, { work: string; workTitle: string; chapters: ChapterMeta[] }>();
    for (const item of chapters) {
      const current = map.get(item.work) ?? { work: item.work, workTitle: item.workTitle, chapters: [] };
      current.chapters.push(item);
      map.set(item.work, current);
    }
    return [...map.values()].sort(
      (a, b) => WORK_ORDER.indexOf(a.work) - WORK_ORDER.indexOf(b.work),
    );
  }, [chapters]);

  const currentChapters = works.find((item) => item.work === work)?.chapters ?? [];
  const chapterNotes = notes.filter((note) => verses.some((verse) => verse.id === note.verseId));

  function openVerse(id: string | null) {
    setActiveId(id);
    setDraft("");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-accent-soft text-accent">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-xl leading-none">Journaled Reading</p>
              <p className="mt-1 text-sm text-muted">Four books, one shelf</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/account"
              className="group hidden min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted sm:inline-flex"
            >
              <ScrollText className="icon-book size-4" aria-hidden="true" />
              Profile
            </Link>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex gap-2">
          <Tab
            active={panel === "read"}
            onClick={() => setPanel("read")}
            icon={<Library className="icon-book size-4" aria-hidden="true" />}
            label="Shelf"
          />
          <Tab
            active={panel === "search"}
            onClick={() => setPanel("search")}
            icon={<Search className="icon-search size-4" aria-hidden="true" />}
            label="Journal"
          />
        </div>

        {panel === "search" ? (
          <section className="mt-6">
            <h1 className="font-display text-4xl">Journal</h1>
            <p className="mt-1 text-muted">Notes, highlights, and bookmarks from every book.</p>
            <label className="group mt-4 flex min-h-11 items-center gap-2 rounded-full border border-line bg-sheet px-4">
              <Search className="icon-search size-4 text-muted" aria-hidden="true" />
              <span className="sr-only">Search</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a note, a book, or a line"
                className="w-full bg-transparent py-2 text-base outline-none"
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {(
                [
                  ["all", "All"],
                  ["notes", "Notes"],
                  ["highlights", "Highlights"],
                  ["bookmarks", "Bookmarks"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={
                    "min-h-11 rounded-full border px-3 text-sm " +
                    (filter === key ? "border-accent bg-accent-soft text-accent" : "border-line bg-sheet text-muted")
                  }
                >
                  {label}
                </button>
              ))}
            </div>
            <ul className="mt-4 grid gap-3">
              {hits.length === 0 ? <li className="text-muted">Nothing saved in this view yet.</li> : null}
              {hits.map((hit) => (
                <li key={`${hit.kind}-${hit.id}`} className="rounded-card border border-line bg-sheet p-4">
                  <button
                    type="button"
                    className="text-left"
                    onClick={() => {
                      setWork(hit.work);
                      setChapter(hit.chapter);
                      openVerse(hit.verseId);
                      setPanel("read");
                    }}
                  >
                    <p className="text-sm text-accent">
                      {hit.title} · {hit.verseId}
                    </p>
                    <p className="mt-2 leading-relaxed">{hit.body}</p>
                  </button>
                  {hit.kind === "note" ? (
                    <button
                      type="button"
                      className="mt-3 min-h-11 text-sm text-muted"
                      onClick={() => {
                        void deleteNote({ data: { id: hit.id } }).then(() => {
                          setHits((current) => current.filter((item) => item.id !== hit.id));
                          setNotes((current) => current.filter((item) => item.id !== hit.id));
                        });
                      }}
                    >
                      Delete note
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="mt-6">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {works.map((item) => (
                <li key={item.work}>
                  <button
                    type="button"
                    onClick={() => {
                      setWork(item.work);
                      setChapter(item.chapters[0]?.chapter ?? 1);
                      openVerse(null);
                    }}
                    className={
                      "group h-full w-full rounded-card border p-4 text-left " +
                      (item.work === work ? "border-accent bg-sheet" : "border-line bg-sheet")
                    }
                  >
                    <BookOpen className="icon-book size-5 text-accent" aria-hidden="true" />
                    <span className="mt-3 block font-display text-2xl leading-tight">{item.workTitle}</span>
                    <span className="mt-1 block text-sm text-muted">{item.chapters.length} chapters</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              {currentChapters.map((item) => (
                <button
                  key={`${item.work}.${item.chapter}`}
                  type="button"
                  onClick={() => {
                    setChapter(item.chapter);
                    openVerse(null);
                  }}
                  className={
                    "min-h-11 rounded-full border px-3 text-sm " +
                    (item.chapter === chapter
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line bg-sheet text-muted")
                  }
                >
                  {item.chapterTitle}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm text-accent">{verses[0]?.workTitle}</p>
                <h1 className="font-display text-4xl">{verses[0]?.chapterTitle ?? "Reading"}</h1>
              </div>
              {progressId ? (
                <button
                  type="button"
                  className="group inline-flex min-h-11 items-center gap-2 text-sm text-muted"
                  onClick={() => openVerse(progressId)}
                >
                  <Bookmark className="icon-mark size-4" aria-hidden="true" />
                  Continue at {progressId}
                </button>
              ) : null}
            </div>
            {error ? <p className="mt-4 text-sm text-accent">{error}</p> : null}

            <ol className="mt-6 grid gap-3">
              {verses.map((verse) => {
                const marked = highlighted.includes(verse.id);
                const saved = bookmarked.includes(verse.id);
                const open = activeId === verse.id;
                return (
                  <li
                    key={verse.id}
                    id={`verse-${verse.id}`}
                    className={
                      "rounded-card border bg-sheet p-4 " +
                      (marked ? "border-accent bg-accent-soft" : "border-line") +
                      (progressId === verse.id ? " ring-1 ring-accent" : "")
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button type="button" className="text-left" onClick={() => openVerse(open ? null : verse.id)}>
                        <span className="text-xs tracking-wide text-muted">{verse.id}</span>
                        <p className="mt-1 text-lg leading-relaxed">{verse.body}</p>
                      </button>
                      <div className="flex shrink-0 gap-1">
                        <IconButton
                          label={marked ? "Remove highlight" : "Highlight verse"}
                          pressed={marked}
                          onClick={() => {
                            void toggleHighlight({ data: { verseId: verse.id } }).then((result) => {
                              setHighlighted((current) =>
                                result.on
                                  ? current.includes(verse.id)
                                    ? current
                                    : [...current, verse.id]
                                  : current.filter((id) => id !== verse.id),
                              );
                            });
                          }}
                        >
                          <Highlighter className="icon-light size-4" aria-hidden="true" />
                        </IconButton>
                        <IconButton
                          label={saved ? "Remove bookmark" : "Bookmark verse"}
                          pressed={saved}
                          onClick={() => {
                            void toggleBookmark({ data: { verseId: verse.id } }).then((result) => {
                              setBookmarked((current) =>
                                result.on
                                  ? current.includes(verse.id)
                                    ? current
                                    : [...current, verse.id]
                                  : current.filter((id) => id !== verse.id),
                              );
                            });
                          }}
                        >
                          <Bookmark className={"icon-mark size-4 " + (saved ? "mark-pop" : "")} aria-hidden="true" />
                        </IconButton>
                      </div>
                    </div>
                    {open ? (
                      <form
                        className="mt-3 grid gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void saveNote({ data: { verseId: verse.id, body: draft } })
                            .then(() => {
                              setDraft("");
                              setProgressId(verse.id);
                              load(work, chapter);
                            })
                            .catch((err: unknown) =>
                              setError(err instanceof Error ? err.message : "Could not save the note."),
                            );
                        }}
                      >
                        <label className="grid gap-1 text-sm">
                          Note on this verse
                          <textarea
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            rows={3}
                            className="rounded-lg border border-line bg-paper px-3 py-2 text-base"
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="submit"
                            className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm text-accent-ink"
                          >
                            <PenLine className="icon-pen size-4" aria-hidden="true" />
                            Save note
                          </button>
                          <button
                            type="button"
                            className="group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted"
                            onClick={() => {
                              void setProgress({ data: { verseId: verse.id } }).then(() => setProgressId(verse.id));
                            }}
                          >
                            <Bookmark className="icon-mark size-4" aria-hidden="true" />
                            Mark as my place
                          </button>
                        </div>
                      </form>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            {chapterNotes.length ? (
              <div className="mt-8">
                <h2 className="font-display text-2xl">Notes in this chapter</h2>
                <ul className="mt-3 grid gap-2">
                  {chapterNotes.map((note) => (
                    <li key={note.id} className="rounded-card border border-line bg-sheet p-3 text-sm">
                      <p className="text-accent">{note.verseId}</p>
                      <p className="mt-1 leading-relaxed">{note.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <p className="mt-8 max-w-xl text-xs leading-relaxed text-muted">
              Clear English for study, not a copy of a modern translation. Sanskrit and Hindi are not included.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

function Tab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "group inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm " +
        (active ? "bg-accent-soft text-accent" : "text-muted")
      }
    >
      {icon}
      {label}
    </button>
  );
}

function IconButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={
        "group grid size-11 place-items-center rounded-full " +
        (pressed ? "bg-accent text-accent-ink" : "text-muted hover:bg-paper")
      }
    >
      {children}
    </button>
  );
}
