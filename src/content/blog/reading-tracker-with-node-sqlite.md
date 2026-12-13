---
title: "Shelfie: a reading tracker on Node's built-in SQLite"
description: 'A one-container app with no database server, Open Library behind an interface, and a pace calculation that tells you if you are ahead of your reading goal.'
pubDate: 2026-12-13
tags: [node, sqlite, react, testing]
project: shelfie
---

Shelfie tracks what I read: *want to read*, *reading* (with a page slider), and *read* (with stars
and a short review), plus a yearly goal. I wanted it to be the simplest thing to run, so it's one
container and no database server.

## node:sqlite

Node 22 ships an SQLite driver, `node:sqlite`. There's no native module to compile and nothing to
install. It's still marked experimental in Node 22, so the start script hides that warning. The
schema leans on SQLite's own guarantees:

- `CHECK (rating BETWEEN 1 AND 5)` and a fixed set of shelf statuses;
- `UNIQUE (user_id, book_id)`, so a book is on exactly one of your shelves;
- foreign keys switched on, and WAL mode for concurrent reads.

Tests run against an in-memory database, so the whole API suite takes well under a second.

## Books come from an interface

Search goes through a `BookSource` interface. The real one calls the
[Open Library](https://openlibrary.org/developers/api) search API with an identifying User-Agent,
an 8-second timeout and a one-hour cache. A fixture source with a handful of books lets tests and
offline development run without the network. If Open Library is down, the API returns a clear
`502` instead of hanging.

## Rules live on the server

- You can only rate a book you've finished.
- Progress can't exceed the page count.
- Marking a book *read* fills in the progress and the finish date, and a finish date can't be in the future.

The React app respects these rules too, but the server is the one that enforces them.

## Am I on track?

The dashboard compares the books you've read with where you'd need to be today to hit your goal:
`goal × (day of year ÷ days in year)`. You're *ahead*, *on track* (within a book of the pace),
*behind*, or *done*. Past years are judged on their final count.

It's a pure function, `yearStats(entries, year, goal, today)`, so the tests just pass a fixed
`today` and check the answer, with no fake timers and no flaky dates.

## One container

The Docker image builds the React app and the API, and the API serves both. Data lives in a
volume. The CI job builds the image, searches the real Open Library, shelves a book, restarts the
container and checks that the book is still there.
