import { useEffect, useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import {
  BookOpen,
  Feather,
  Library,
  NotebookPen,
  PenLine,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  ensureSeed,
  hasSampleEntries,
  progressOf,
  readingStreak,
  useJournal,
} from "@/lib/journal/store";
import {
  STATUS_LABEL,
  TRADITIONS,
  type Book,
  type BookDraft,
  type Entry,
  type EntryDraft,
  type ReadingStatus,
  type Tradition,
} from "@/lib/journal/types";

type View = "today" | "shelf" | "journal" | "write";

const PROMPTS = [
  "Read one passage slowly enough that you could say it back without the page.",
  "Notice the sentence you want to skip. Stay with that one.",
  "Write the question the text is asking you, not the one you brought to it.",
  "Name one ordinary task today that could be done with the same attention as the reading.",
  "If a single word from the passage had to stay with you until evening, which word?",
  "Where did the text correct you, rather than simply agree with you?",
  "Leave one line unsolved. Let it work on you instead of the other way around.",
];

export function JournalApp() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("today");
  const [openBookId, setOpenBookId] = useState<string | null>(null);
  const [writeBookId, setWriteBookId] = useState<string>("");

  useEffect(() => {
    const unsub = useJournal.persist.onFinishHydration(() => {
      ensureSeed();
      setReady(true);
    });
    void useJournal.persist.rehydrate();
    return unsub;
  }, []);

  const books = useJournal((s) => s.books);
  const entries = useJournal((s) => s.entries);

  function openWrite(bookId?: string) {
    setWriteBookId(bookId ?? books.find((book) => book.status === "reading")?.id ?? books[0]?.id ?? "");
    setView("write");
    setOpenBookId(null);
  }

  function openBook(id: string) {
    setOpenBookId(id);
    setView("shelf");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <button
            type="button"
            onClick={() => {
              setView("today");
              setOpenBookId(null);
            }}
            className="text-left"
          >
            <span className="block font-display text-xl leading-none tracking-tight text-ink">
              Journaled Reading
            </span>
            <span className="mt-1 block text-sm text-muted">Spiritual literature, kept by hand</span>
          </button>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavButton label="Today" active={view === "today"} onClick={() => setView("today")} />
            <NavButton
              label="Shelf"
              active={view === "shelf"}
              onClick={() => {
                setOpenBookId(null);
                setView("shelf");
              }}
            />
            <NavButton label="Journal" active={view === "journal"} onClick={() => setView("journal")} />
            <button
              type="button"
              onClick={() => openWrite()}
              className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
            >
              <PenLine className="size-4" aria-hidden="true" />
              Write
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 md:px-8 md:pb-16">
        {!ready ? (
          <p className="text-muted">Opening your journal…</p>
        ) : view === "today" ? (
          <Today
            books={books}
            entries={entries}
            onWrite={() => openWrite()}
            onOpenBook={openBook}
            onOpenJournal={() => setView("journal")}
          />
        ) : view === "shelf" && openBookId ? (
          <BookDetail
            bookId={openBookId}
            onBack={() => setOpenBookId(null)}
            onWrite={(id) => openWrite(id)}
          />
        ) : view === "shelf" ? (
          <Shelf onOpen={openBook} />
        ) : view === "journal" ? (
          <JournalList onOpenBook={openBook} />
        ) : (
          <WriteEntry
            initialBookId={writeBookId}
            onDone={() => setView("journal")}
            onCancel={() => setView("today")}
          />
        )}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-sheet md:hidden"
        aria-label="Primary"
      >
        <MobileTab
          label="Today"
          icon={BookOpen}
          active={view === "today"}
          onClick={() => setView("today")}
        />
        <MobileTab
          label="Shelf"
          icon={Library}
          active={view === "shelf"}
          onClick={() => {
            setOpenBookId(null);
            setView("shelf");
          }}
        />
        <MobileTab
          label="Journal"
          icon={NotebookPen}
          active={view === "journal"}
          onClick={() => setView("journal")}
        />
        <MobileTab label="Write" icon={Feather} active={view === "write"} onClick={() => openWrite()} />
      </nav>
    </div>
  );
}

function NavButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={
        "min-h-11 rounded-full px-3 text-sm " +
        (active ? "bg-accent-soft font-medium text-accent" : "text-muted hover:text-ink")
      }
    >
      {label}
    </button>
  );
}

function MobileTab({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof BookOpen;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={
        "flex min-h-16 flex-col items-center justify-center gap-1 text-xs " +
        (active ? "text-accent" : "text-muted")
      }
    >
      <Icon className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}

function Today({
  books,
  entries,
  onWrite,
  onOpenBook,
  onOpenJournal,
}: {
  books: Book[];
  entries: Entry[];
  onWrite: () => void;
  onOpenBook: (id: string) => void;
  onOpenJournal: () => void;
}) {
  const reading = books.filter((book) => book.status === "reading");
  const recent = [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const streak = readingStreak(entries);
  const prompt = PROMPTS[dayOfYear(new Date()) % PROMPTS.length];
  const greeting = greetingFor(new Date());

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
      <section>
        <p className="text-sm tracking-wide text-muted uppercase">{format(new Date(), "EEEE, d MMMM")}</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-ink">{greeting}</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink">{prompt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onWrite}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink"
          >
            <PenLine className="size-4" aria-hidden="true" />
            Record a reflection
          </button>
          <p className="text-sm text-muted">
            {streak === 0
              ? "No reading streak yet. One note today begins it."
              : `${streak} day${streak === 1 ? "" : "s"} of notes in a row.`}
          </p>
        </div>
      </section>

      <aside className="flex flex-col gap-4">
        <h2 className="font-display text-2xl">On the desk</h2>
        {reading.length === 0 ? (
          <p className="rounded-card border border-line bg-sheet p-4 text-muted">
            Nothing is marked as currently reading. Open the shelf and set a book aside for this season.
          </p>
        ) : (
          reading.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onOpenBook(book.id)}
              className="rounded-card border border-line bg-sheet p-4 text-left"
            >
              <BookMeta book={book} />
              <Progress book={book} />
            </button>
          ))
        )}
      </aside>

      <section className="lg:col-span-2">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl">Recent reflections</h2>
          <button type="button" onClick={onOpenJournal} className="min-h-11 text-sm text-accent">
            All notes
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="text-muted">Your journal is empty. The first note can be a single sentence.</p>
        ) : (
          <ul className="grid gap-3">
            {recent.map((entry) => (
              <li key={entry.id}>
                <EntryCard entry={entry} books={books} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Shelf({ onOpen }: { onOpen: (id: string) => void }) {
  const books = useJournal((s) => s.books);
  const addBook = useJournal((s) => s.addBook);
  const [filter, setFilter] = useState<"all" | ReadingStatus>("all");
  const [adding, setAdding] = useState(false);

  const visible = books.filter((book) => filter === "all" || book.status === filter);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Shelf</h1>
          <p className="mt-1 text-muted">Books you are reading, finishing, or waiting to begin.</p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add a book
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {(["all", "reading", "queued", "finished"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={
              "min-h-11 rounded-full border px-3 text-sm " +
              (filter === key
                ? "border-accent bg-accent-soft text-accent"
                : "border-line bg-sheet text-muted")
            }
          >
            {key === "all" ? "All" : STATUS_LABEL[key]}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="mt-8 text-muted">No books in this group yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {visible.map((book) => (
            <li key={book.id}>
              <button
                type="button"
                onClick={() => onOpen(book.id)}
                className="flex h-full w-full flex-col rounded-card border border-line bg-sheet p-4 text-left"
              >
                <BookMeta book={book} />
                <Progress book={book} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <FormDialog title="Add a book" onClose={() => setAdding(false)}>
          <BookForm
            submitLabel="Place on the shelf"
            onCancel={() => setAdding(false)}
            onSubmit={(draft) => {
              const id = addBook(draft);
              setAdding(false);
              onOpen(id);
            }}
          />
        </FormDialog>
      ) : null}
    </section>
  );
}

function BookDetail({
  bookId,
  onBack,
  onWrite,
}: {
  bookId: string;
  onBack: () => void;
  onWrite: (id: string) => void;
}) {
  const book = useJournal((s) => s.books.find((item) => item.id === bookId));
  const entries = useJournal((s) => s.entries.filter((entry) => entry.bookId === bookId));
  const updateBook = useJournal((s) => s.updateBook);
  const removeBook = useJournal((s) => s.removeBook);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (!book) {
    return (
      <section>
        <p className="text-muted">That book is no longer on the shelf.</p>
        <button type="button" onClick={onBack} className="mt-3 min-h-11 text-accent">
          Back to the shelf
        </button>
      </section>
    );
  }

  const sorted = [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <section>
      <button type="button" onClick={onBack} className="min-h-11 text-sm text-muted">
        Back to the shelf
      </button>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-accent">{book.tradition}</p>
          <h1 className="font-display text-4xl leading-tight">{book.title}</h1>
          <p className="mt-1 text-lg text-muted">{book.author}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onWrite(book.id)}
            className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
          >
            Write about this book
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-11 rounded-full border border-line bg-sheet px-4 text-sm"
          >
            Edit
          </button>
        </div>
      </div>

      <div className="mt-6 max-w-md rounded-card border border-line bg-sheet p-4">
        <label className="text-sm text-muted" htmlFor="page">
          {book.totalPages > 0
            ? `Page ${book.currentPage} of ${book.totalPages}`
            : "Mark how far you have come"}
        </label>
        {book.totalPages > 0 ? (
          <input
            id="page"
            type="range"
            min={0}
            max={book.totalPages}
            value={book.currentPage}
            onChange={(event) => updateBook(book.id, { currentPage: Number(event.target.value) })}
            className="mt-3 w-full accent-accent"
          />
        ) : (
          <p className="mt-2 text-sm text-muted">Add a page count while editing to track progress.</p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {(["reading", "queued", "finished"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateBook(book.id, { status })}
              className={
                "min-h-11 rounded-full border px-3 text-sm " +
                (book.status === status
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-line text-muted")
              }
            >
              {STATUS_LABEL[status]}
            </button>
          ))}
        </div>
      </div>

      <h2 className="mt-8 font-display text-2xl">Notes from this book</h2>
      {sorted.length === 0 ? (
        <p className="mt-2 text-muted">No reflections yet.</p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {sorted.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} books={[book]} />
            </li>
          ))}
        </ul>
      )}

      {confirming ? (
        <div className="mt-8 rounded-card border border-line bg-sheet p-4">
          <p>Remove this book and every note attached to it?</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                removeBook(book.id);
                onBack();
              }}
              className="min-h-11 rounded-full bg-accent px-4 text-sm text-accent-ink"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-11 rounded-full border border-line px-4 text-sm"
            >
              Keep
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-muted"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Remove from shelf
        </button>
      )}

      {editing ? (
        <FormDialog title="Edit book" onClose={() => setEditing(false)}>
          <BookForm
            initial={book}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSubmit={(draft) => {
              updateBook(book.id, draft);
              setEditing(false);
            }}
          />
        </FormDialog>
      ) : null}
    </section>
  );
}

function JournalList({ onOpenBook }: { onOpenBook: (id: string) => void }) {
  const books = useJournal((s) => s.books);
  const entries = useJournal((s) => s.entries);
  const clearSamples = useJournal((s) => s.clearSamples);
  const [query, setQuery] = useState("");
  const samples = hasSampleEntries(entries);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((entry) => {
        if (!needle) return true;
        const book = books.find((item) => item.id === entry.bookId);
        const haystack = [
          entry.reference,
          entry.lectio,
          entry.meditation,
          entry.prayer,
          entry.word,
          book?.title ?? "",
          book?.author ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      });
  }, [books, entries, query]);

  return (
    <section>
      <h1 className="font-display text-4xl">Journal</h1>
      <p className="mt-1 text-muted">Lectio, meditation, and prayer, kept with the book that prompted them.</p>
      <label className="mt-5 flex min-h-11 items-center gap-2 rounded-full border border-line bg-sheet px-4">
        <Search className="size-4 text-muted" aria-hidden="true" />
        <span className="sr-only">Search notes</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a word, a passage, a title"
          className="w-full bg-transparent py-2 text-base outline-none"
        />
      </label>
      {samples ? (
        <p className="mt-4 text-sm text-muted">
          A few sample notes are here so the journal is not blank.{" "}
          <button type="button" onClick={clearSamples} className="text-accent">
            Clear sample notes
          </button>
        </p>
      ) : null}
      {filtered.length === 0 ? (
        <p className="mt-8 text-muted">No notes match.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {filtered.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} books={books} onOpenBook={onOpenBook} removable />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function WriteEntry({
  initialBookId,
  onDone,
  onCancel,
}: {
  initialBookId: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const books = useJournal((s) => s.books);
  const addEntry = useJournal((s) => s.addEntry);
  const [draft, setDraft] = useState<EntryDraft>({
    bookId: initialBookId,
    reference: "",
    lectio: "",
    meditation: "",
    prayer: "",
    word: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft((current) => ({ ...current, bookId: current.bookId || initialBookId }));
  }, [initialBookId]);

  if (books.length === 0) {
    return (
      <section>
        <h1 className="font-display text-4xl">Write</h1>
        <p className="mt-2 text-muted">Add a book to the shelf before recording a reflection.</p>
        <button type="button" onClick={onCancel} className="mt-4 min-h-11 text-accent">
          Back
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-2xl">
      <h1 className="font-display text-4xl">A reflection</h1>
      <p className="mt-2 text-muted">
        Four movements, in the shape of lectio divina. Use only the lines you need.
      </p>
      <form
        className="mt-6 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const filled = [draft.lectio, draft.meditation, draft.prayer, draft.word, draft.reference].some(
            (value) => value.trim(),
          );
          if (!draft.bookId) {
            setError("Choose a book.");
            return;
          }
          if (!filled) {
            setError("Write at least one line.");
            return;
          }
          addEntry(draft);
          onDone();
        }}
      >
        <Field label="Book">
          <select
            value={draft.bookId}
            onChange={(event) => setDraft({ ...draft, bookId: event.target.value })}
            className={fieldClass}
          >
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Passage or page" hint="A chapter, verse, or page number.">
          <input
            value={draft.reference}
            onChange={(event) => setDraft({ ...draft, reference: event.target.value })}
            className={fieldClass}
            placeholder="Book I, chapter 2"
          />
        </Field>
        <Field label="Lectio" hint="What you read, in a few words of your own.">
          <textarea
            value={draft.lectio}
            onChange={(event) => setDraft({ ...draft, lectio: event.target.value })}
            className={areaClass}
            rows={3}
          />
        </Field>
        <Field label="Meditatio" hint="What stayed, resisted, or surprised you.">
          <textarea
            value={draft.meditation}
            onChange={(event) => setDraft({ ...draft, meditation: event.target.value })}
            className={areaClass}
            rows={3}
          />
        </Field>
        <Field label="Oratio" hint="The prayer the reading became.">
          <textarea
            value={draft.prayer}
            onChange={(event) => setDraft({ ...draft, prayer: event.target.value })}
            className={areaClass}
            rows={3}
          />
        </Field>
        <Field label="One word" hint="What remains when the page is closed.">
          <input
            value={draft.word}
            onChange={(event) => setDraft({ ...draft, word: event.target.value })}
            className={fieldClass}
          />
        </Field>
        {error ? <p className="text-sm text-accent">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="min-h-11 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink"
          >
            Save reflection
          </button>
          <button type="button" onClick={onCancel} className="min-h-11 rounded-full px-4 text-sm text-muted">
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

function BookForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Book;
  submitLabel: string;
  onSubmit: (draft: BookDraft) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [tradition, setTradition] = useState<Tradition>(initial?.tradition ?? "Christian classic");
  const [status, setStatus] = useState<ReadingStatus>(initial?.status ?? "reading");
  const [currentPage, setCurrentPage] = useState(String(initial?.currentPage ?? 0));
  const [totalPages, setTotalPages] = useState(String(initial?.totalPages ?? ""));
  const [error, setError] = useState("");

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) {
          setError("A title is required.");
          return;
        }
        onSubmit({
          title: title.trim(),
          author: author.trim() || "Unknown",
          tradition,
          status,
          currentPage: Number(currentPage) || 0,
          totalPages: Number(totalPages) || 0,
        });
      }}
    >
      <Field label="Title">
        <input value={title} onChange={(event) => setTitle(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Author">
        <input value={author} onChange={(event) => setAuthor(event.target.value)} className={fieldClass} />
      </Field>
      <Field label="Tradition">
        <select
          value={tradition}
          onChange={(event) => setTradition(event.target.value as Tradition)}
          className={fieldClass}
        >
          {TRADITIONS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </Field>
      <Field label="Status">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as ReadingStatus)}
          className={fieldClass}
        >
          {(["reading", "queued", "finished"] as const).map((item) => (
            <option key={item} value={item}>
              {STATUS_LABEL[item]}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Current page">
          <input
            inputMode="numeric"
            value={currentPage}
            onChange={(event) => setCurrentPage(event.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Total pages">
          <input
            inputMode="numeric"
            value={totalPages}
            onChange={(event) => setTotalPages(event.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="min-h-11 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
        >
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="min-h-11 rounded-full px-3 text-sm text-muted">
          Cancel
        </button>
      </div>
    </form>
  );
}

function EntryCard({
  entry,
  books,
  onOpenBook,
  removable = false,
}: {
  entry: Entry;
  books: Book[];
  onOpenBook?: (id: string) => void;
  removable?: boolean;
}) {
  const removeEntry = useJournal((s) => s.removeEntry);
  const book = books.find((item) => item.id === entry.bookId);
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="rounded-card border border-line bg-sheet p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        {book && onOpenBook ? (
          <button type="button" onClick={() => onOpenBook(book.id)} className="text-left font-medium">
            {book.title}
          </button>
        ) : (
          <p className="font-medium">{book?.title ?? "Untitled book"}</p>
        )}
        <time className="text-sm text-muted" dateTime={entry.createdAt}>
          {format(new Date(entry.createdAt), "d MMM yyyy")}
        </time>
      </div>
      {entry.reference ? <p className="mt-1 text-sm text-accent">{entry.reference}</p> : null}
      {entry.word ? (
        <p className="mt-3 font-display text-2xl leading-tight text-ink">{entry.word}</p>
      ) : null}
      <EntryLine label="Lectio" text={entry.lectio} />
      <EntryLine label="Meditatio" text={entry.meditation} />
      <EntryLine label="Oratio" text={entry.prayer} />
      {removable ? (
        confirming ? (
          <div className="mt-3 flex gap-3 text-sm">
            <button type="button" onClick={() => removeEntry(entry.id)} className="min-h-11 text-accent">
              Delete note
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="min-h-11 text-muted">
              Keep
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="mt-3 min-h-11 text-sm text-muted"
          >
            Delete
          </button>
        )
      ) : null}
    </article>
  );
}

function EntryLine({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <p className="mt-3 text-sm leading-relaxed">
      <span className="mr-2 text-muted">{label}</span>
      {text}
    </p>
  );
}

function BookMeta({ book }: { book: Book }) {
  return (
    <>
      <p className="text-xs tracking-wide text-accent uppercase">{STATUS_LABEL[book.status]}</p>
      <h3 className="mt-1 font-display text-2xl leading-tight">{book.title}</h3>
      <p className="text-sm text-muted">
        {book.author} · {book.tradition}
      </p>
    </>
  );
}

function Progress({ book }: { book: Book }) {
  const ratio = progressOf(book);
  if (book.totalPages <= 0) return null;
  return (
    <div className="mt-4">
      <div className="h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-accent" style={{ width: `${Math.round(ratio * 100)}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {book.currentPage} of {book.totalPages} pages
      </p>
    </div>
  );
}

function FormDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/40 p-4 sm:items-center" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-sheet p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="dialog-title" className="font-display text-2xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm text-muted">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {hint ? <span className="text-muted">{hint}</span> : null}
      {children}
    </label>
  );
}

const fieldClass =
  "min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-base text-ink outline-none";
const areaClass =
  "w-full rounded-lg border border-line bg-paper px-3 py-2 text-base leading-relaxed text-ink outline-none";

function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning.";
  if (hour < 17) return "Good afternoon.";
  return "Good evening.";
}

function dayOfYear(date: Date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}
