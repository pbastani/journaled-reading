import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Bookmark, Highlighter, PenLine, Search } from "lucide-react";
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

type ChapterMeta = { book: number; chapter: number; chapterTitle: string; bookTitle: string };
type Verse = {
  id: string;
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
  title: string;
  body: string;
  verseBody?: string;
  createdAt?: string;
};

export function ReaderApp() {
  const { user, isPending } = useCurrentUserState();
  if (isPending || !user) return <Welcome pending={isPending} />;
  return <Journal />;
}

function Welcome({ pending }: { pending: boolean }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-lg place-items-center px-4">
      <div className="text-center">
        <h1 className="font-display text-4xl">Journaled Reading</h1>
        <p className="mt-3 text-muted">
          A quiet place for the Yoga Vasishtha. Sign in to keep verse notes, marks, and your place.
        </p>
        {pending ? (
          <p className="mt-6 text-sm text-muted">Checking your session…</p>
        ) : (
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm text-accent-ink"
          >
            Sign in
          </Link>
        )}
      </div>
    </main>
  );
}

function Journal() {
  const [place, setPlace] = useState({ book: 1, chapter: 1 });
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

  function load(book: number, chapter: number) {
    setError("");
    void getChapter({ data: { book, chapter } })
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
    load(place.book, place.chapter);
  }, [place.book, place.chapter]);

  useEffect(() => {
    if (panel !== "search") return;
    const handle = setTimeout(() => {
      void searchJournal({ data: { query, filter: filter === "all" ? "notes" : filter } }).then(setHits);
    }, 200);
    return () => clearTimeout(handle);
  }, [panel, query, filter]);

  const active = verses.find((verse) => verse.id === activeId) ?? null;
  const chapterNotes = notes.filter((note) => verses.some((verse) => verse.id === note.verseId));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-display text-xl leading-none">Journaled Reading</p>
            <p className="mt-1 text-sm text-muted">Yoga Vasishtha · English</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/account" className="hidden text-sm text-muted sm:inline">
              Profile
            </Link>
            <UserButton />
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[16rem_1fr]">
        <aside className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPanel("read")}
              className={
                "min-h-11 flex-1 rounded-full text-sm " +
                (panel === "read" ? "bg-accent-soft text-accent" : "text-muted")
              }
            >
              Text
            </button>
            <button
              type="button"
              onClick={() => setPanel("search")}
              className={
                "group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm " +
                (panel === "search" ? "bg-accent-soft text-accent" : "text-muted")
              }
            >
              <Search className="icon-nudge size-4" aria-hidden="true" />
              Journal
            </button>
          </div>
          {chapters.map((chapter) => (
            <button
              key={`${chapter.book}.${chapter.chapter}`}
              type="button"
              onClick={() => {
                setPanel("read");
                setPlace({ book: chapter.book, chapter: chapter.chapter });
              }}
              className={
                "rounded-card border px-3 py-3 text-left " +
                (place.chapter === chapter.chapter && panel === "read"
                  ? "border-accent bg-sheet"
                  : "border-line bg-sheet")
              }
            >
              <span className="text-xs tracking-wide text-accent uppercase">
                {chapter.book}.{chapter.chapter}
              </span>
              <span className="mt-1 block font-display text-xl">{chapter.chapterTitle}</span>
            </button>
          ))}
          <p className="text-xs leading-relaxed text-muted">
            This English is a clear rendering of the traditional opening, for study beside your notes. Sanskrit
            and Hindi are not included. The machine translation on yogavasishtha.com is not reproduced.
          </p>
        </aside>
        {panel === "search" ? (
          <section>
            <h1 className="font-display text-4xl">Journal</h1>
            <label className="mt-4 flex min-h-11 items-center gap-2 rounded-full border border-line bg-sheet px-4">
              <Search className="size-4 text-muted" aria-hidden="true" />
              <span className="sr-only">Search</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search a note or a verse"
                className="w-full bg-transparent py-2 text-base outline-none"
              />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["all", "notes", "highlights", "bookmarks"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={
                    "min-h-11 rounded-full border px-3 text-sm capitalize " +
                    (filter === key ? "border-accent bg-accent-soft text-accent" : "border-line text-muted")
                  }
                >
                  {key}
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
                      const [book, chapter] = hit.verseId.split(".").map(Number);
                      setPlace({ book, chapter });
                      setActiveId(hit.verseId);
                      setPanel("read");
                    }}
                  >
                    <p className="text-sm text-accent">
                      {hit.title} · {hit.verseId}
                    </p>
                    <p className="mt-2">{hit.body}</p>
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
          <section>
            <p className="text-sm text-accent">{verses[0]?.bookTitle}</p>
            <h1 className="font-display text-4xl">{verses[0]?.chapterTitle ?? "Reading"}</h1>
            {progressId ? (
              <button
                type="button"
                className="mt-2 text-sm text-muted"
                onClick={() => {
                  const [book, chapter] = progressId.split(".").map(Number);
                  setPlace({ book, chapter });
                  setActiveId(progressId);
                }}
              >
                Continue at {progressId}
              </button>
            ) : null}
            {error ? <p className="mt-4 text-sm text-accent">{error}</p> : null}
            <ol className="mt-6 grid gap-3">
              {verses.map((verse) => {
                const marked = highlighted.includes(verse.id);
                const saved = bookmarked.includes(verse.id);
                const open = activeId === verse.id;
                return (
                  <li
                    key={verse.id}
                    className={
                      "rounded-card border bg-sheet p-4 " +
                      (marked ? "border-accent bg-accent-soft" : "border-line") +
                      (progressId === verse.id ? " ring-1 ring-accent" : "")
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button type="button" className="text-left" onClick={() => setActiveId(open ? null : verse.id)}>
                        <span className="text-xs text-muted">{verse.id}</span>
                        <p className="mt-1 text-lg leading-relaxed">{verse.body}</p>
                      </button>
                      <div className="flex shrink-0 gap-1">
                        <IconButton
                          label={marked ? "Remove highlight" : "Highlight verse"}
                          pressed={marked}
                          onClick={() => {
                            void toggleHighlight({ data: { verseId: verse.id } }).then((result) => {
                              setHighlighted((current) =>
                                result.on ? [...current, verse.id] : current.filter((id) => id !== verse.id),
                              );
                            });
                          }}
                        >
                          <Highlighter className="icon-nudge size-4" aria-hidden="true" />
                        </IconButton>
                        <IconButton
                          label={saved ? "Remove bookmark" : "Bookmark verse"}
                          pressed={saved}
                          onClick={() => {
                            void toggleBookmark({ data: { verseId: verse.id } }).then((result) => {
                              setBookmarked((current) =>
                                result.on ? [...current, verse.id] : current.filter((id) => id !== verse.id),
                              );
                            });
                          }}
                        >
                          <Bookmark className={"icon-nudge size-4 " + (saved ? "mark-pop" : "")} aria-hidden="true" />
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
                              load(place.book, place.chapter);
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
                            <PenLine className="icon-nudge size-4" aria-hidden="true" />
                            Save note
                          </button>
                          <button
                            type="button"
                            className="min-h-11 rounded-full px-3 text-sm text-muted"
                            onClick={() => {
                              void setProgress({ data: { verseId: verse.id } }).then(() => setProgressId(verse.id));
                            }}
                          >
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
                      <p className="mt-1">{note.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        )}
      </main>
    </div>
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
