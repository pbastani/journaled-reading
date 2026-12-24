import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { OPENING } from "@/lib/scripture/opening";

type Sql = Awaited<ReturnType<typeof getSql>>;

async function ensureVerses(sql: Sql) {
  const existing = await sql<{ n: number }>`select count(*)::int as n from verses`;
  if ((existing[0]?.n ?? 0) >= OPENING.length) return;
  for (const verse of OPENING) {
    await sql`
      insert into verses (id, work, work_title, book, chapter, verse, book_title, chapter_title, body)
      values (
        ${verse.id},
        ${verse.work},
        ${verse.workTitle},
        ${verse.book},
        ${verse.chapter},
        ${verse.verse},
        ${verse.bookTitle},
        ${verse.chapterTitle},
        ${verse.body}
      )
      on conflict (id) do update set
        work = excluded.work,
        work_title = excluded.work_title,
        book_title = excluded.book_title,
        chapter_title = excluded.chapter_title,
        body = excluded.body
    `;
  }
}

export type VerseRow = {
  id: string;
  book: number;
  chapter: number;
  verse: number;
  bookTitle: string;
  chapterTitle: string;
  body: string;
};

export type NoteRow = {
  id: string;
  verseId: string;
  body: string;
  createdAt: string;
  reference: string;
  verseBody: string;
};

function cleanText(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) throw new Error("Write something first.");
  if (text.length > max) throw new Error("That is too long.");
  return text;
}

export const getChapter = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { work: string; chapter: number }) => {
    if (!input.work || !Number.isInteger(input.chapter)) throw new Error("Choose a chapter.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await ensureVerses(sql);
    const verses = await sql<{
      id: string;
      work: string;
      work_title: string;
      book: number;
      chapter: number;
      verse: number;
      book_title: string;
      chapter_title: string;
      body: string;
    }>`
      select id, work, work_title, book, chapter, verse, book_title, chapter_title, body
      from verses
      where work = ${data.work} and chapter = ${data.chapter}
      order by verse
    `;
    const userId = context.userId;
    const marks = await sql<{ verse_id: string; kind: string }>`
      select verse_id, 'highlight' as kind from highlights where user_id = ${userId}
      union all
      select verse_id, 'bookmark' as kind from bookmarks where user_id = ${userId}
    `;
    const notes = await sql<{ id: string; verse_id: string; body: string; created_at: string }>`
      select id, verse_id, body, created_at
      from journal_entries
      where user_id = ${userId}
      order by created_at desc
    `;
    const progress = await sql<{ verse_id: string }>`
      select verse_id from reading_places where user_id = ${userId} and work = ${data.work}
    `;
    const chapters = await sql<{
      work: string;
      work_title: string;
      chapter: number;
      chapter_title: string;
      book_title: string;
    }>`
      select distinct work, work_title, chapter, chapter_title, book_title
      from verses
      order by work, chapter
    `;
    return {
      chapters: chapters.map((row) => ({
        work: row.work,
        workTitle: row.work_title,
        chapter: row.chapter,
        chapterTitle: row.chapter_title,
        bookTitle: row.book_title,
      })),
      verses: verses.map((row) => ({
        id: row.id,
        work: row.work,
        workTitle: row.work_title,
        book: row.book,
        chapter: row.chapter,
        verse: row.verse,
        bookTitle: row.book_title,
        chapterTitle: row.chapter_title,
        body: row.body,
      })),
      highlighted: marks.filter((mark) => mark.kind === "highlight").map((mark) => mark.verse_id),
      bookmarked: marks.filter((mark) => mark.kind === "bookmark").map((mark) => mark.verse_id),
      notes: notes.map((note) => ({
        id: note.id,
        verseId: note.verse_id,
        body: note.body,
        createdAt: note.created_at,
      })),
      progressVerseId: progress[0]?.verse_id ?? null,
    };
  });

export const saveNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { verseId: string; body: string }) => ({
    verseId: input.verseId,
    body: cleanText(input.body, 4000),
  }))
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const id = crypto.randomUUID();
    await sql`
      insert into journal_entries (id, user_id, verse_id, body)
      values (${id}, ${context.userId}, ${data.verseId}, ${data.body})
    `;
    await sql`
      insert into reading_places (user_id, work, verse_id)
      select ${context.userId}, work, ${data.verseId} from verses where id = ${data.verseId}
      on conflict (user_id, work) do update set verse_id = ${data.verseId}, updated_at = now()
    `;
    return { id };
  });

export const deleteNote = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await sql`delete from journal_entries where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true };
  });

export const toggleHighlight = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { verseId: string }) => input)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const existing = await sql<{ verse_id: string }>`
      select verse_id from highlights where user_id = ${context.userId} and verse_id = ${data.verseId}
    `;
    if (existing.length) {
      await sql`delete from highlights where user_id = ${context.userId} and verse_id = ${data.verseId}`;
      return { on: false };
    }
    await sql`
      insert into highlights (user_id, verse_id) values (${context.userId}, ${data.verseId})
    `;
    return { on: true };
  });

export const toggleBookmark = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { verseId: string }) => input)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const existing = await sql<{ verse_id: string }>`
      select verse_id from bookmarks where user_id = ${context.userId} and verse_id = ${data.verseId}
    `;
    if (existing.length) {
      await sql`delete from bookmarks where user_id = ${context.userId} and verse_id = ${data.verseId}`;
      return { on: false };
    }
    await sql`insert into bookmarks (user_id, verse_id) values (${context.userId}, ${data.verseId})`;
    return { on: true };
  });

export const setProgress = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { verseId: string }) => input)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await sql`
      insert into reading_places (user_id, work, verse_id)
      select ${context.userId}, work, ${data.verseId} from verses where id = ${data.verseId}
      on conflict (user_id, work) do update set verse_id = ${data.verseId}, updated_at = now()
    `;
    return { ok: true };
  });

export const searchJournal = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { query: string; filter: "all" | "notes" | "highlights" | "bookmarks" }) => {
    const query = input.query.trim().slice(0, 120).replace(/[%_]/g, "");
    const filter = input.filter ?? "all";
    return { query, filter };
  })
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const userId = context.userId;
    const like = `%${data.query}%`;
    const hits: {
      kind: "highlight" | "bookmark" | "note";
      id: string;
      verseId: string;
      work: string;
      chapter: number;
      title: string;
      body: string;
      verseBody?: string;
      createdAt?: string;
    }[] = [];
    if (data.filter === "highlights" || data.filter === "bookmarks" || data.filter === "all") {
      if (data.filter !== "bookmarks") {
        const rows = await sql<{
          id: string;
          body: string;
          chapter_title: string;
          work: string;
          work_title: string;
          chapter: number;
        }>`
          select v.id, v.body, v.chapter_title, v.work, v.work_title, v.chapter
          from highlights h
          join verses v on v.id = h.verse_id
          where h.user_id = ${userId}
            and (${data.query} = '' or v.body ilike ${like} or v.work_title ilike ${like} or v.id ilike ${like})
          order by v.work, v.chapter, v.verse
        `;
        hits.push(
          ...rows.map((row) => ({
            kind: "highlight" as const,
            id: row.id,
            verseId: row.id,
            work: row.work,
            chapter: row.chapter,
            title: `${row.work_title} · ${row.chapter_title}`,
            body: row.body,
          })),
        );
      }
      if (data.filter !== "highlights") {
        const rows = await sql<{
          id: string;
          body: string;
          chapter_title: string;
          work: string;
          work_title: string;
          chapter: number;
        }>`
          select v.id, v.body, v.chapter_title, v.work, v.work_title, v.chapter
          from bookmarks b
          join verses v on v.id = b.verse_id
          where b.user_id = ${userId}
            and (${data.query} = '' or v.body ilike ${like} or v.work_title ilike ${like} or v.id ilike ${like})
          order by v.work, v.chapter, v.verse
        `;
        hits.push(
          ...rows.map((row) => ({
            kind: "bookmark" as const,
            id: row.id,
            verseId: row.id,
            work: row.work,
            chapter: row.chapter,
            title: `${row.work_title} · ${row.chapter_title}`,
            body: row.body,
          })),
        );
      }
      if (data.filter !== "all") return hits;
    }
    const rows = await sql<{
      id: string;
      body: string;
      verse_id: string;
      created_at: string;
      verse_body: string;
      chapter_title: string;
      work: string;
      work_title: string;
      chapter: number;
    }>`
      select e.id, e.body, e.verse_id, e.created_at, v.body as verse_body, v.chapter_title, v.work, v.work_title, v.chapter
      from journal_entries e
      join verses v on v.id = e.verse_id
      where e.user_id = ${userId}
        and (
          ${data.query} = ''
          or e.body ilike ${like}
          or v.body ilike ${like}
          or v.work_title ilike ${like}
          or e.verse_id ilike ${like}
        )
      order by e.created_at desc
    `;
    hits.push(
      ...rows.map((row) => ({
        kind: "note" as const,
        id: row.id,
        verseId: row.verse_id,
        work: row.work,
        chapter: row.chapter,
        title: `${row.work_title} · ${row.chapter_title}`,
        body: row.body,
        verseBody: row.verse_body,
        createdAt: row.created_at,
      })),
    );
    return hits;
  });

export const saveProfile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { displayName: string }) => ({
    displayName: cleanText(input.displayName, 80),
  }))
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await sql`
      insert into profiles (user_id, display_name)
      values (${context.userId}, ${data.displayName})
      on conflict (user_id) do update
      set display_name = ${data.displayName}, updated_at = now()
    `;
    return { displayName: data.displayName };
  });

export const getProfile = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ display_name: string }>`
      select display_name from profiles where user_id = ${context.userId}
    `;
    return { displayName: rows[0]?.display_name ?? "" };
  });
