---
title: 'No double bookings: letting Postgres enforce the hard rule'
description: 'In StayNest the database, not the application, guarantees that two stays in the same room can never overlap, and I test it with 20 parallel requests.'
pubDate: 2026-12-13
tags: [postgres, nestjs, concurrency, api]
project: staynest
---

The classic bug in a booking system: two people book the last room at the same moment. Both
requests check availability, both see a free room, both insert. The usual fixes (locking in
application code, "check then insert" inside a transaction) are easy to get subtly wrong.

In StayNest I moved the rule into the database.

## An exclusion constraint

```sql
CONSTRAINT no_double_booking EXCLUDE USING gist (
  room_id WITH =,
  daterange(check_in, check_out, '[)') WITH &&
) WHERE (status = 'confirmed')
```

It reads: *no two confirmed bookings may have the same room and overlapping date ranges.*
`'[)'` makes the check-out day exclusive, so one guest can leave on the 12th and the next arrive
the same day. Cancelled bookings fall outside the `WHERE`, so they free the room immediately.
It needs the `btree_gist` extension for the `=` part.

Now an overlap isn't something the code must remember to prevent. It's impossible.

## Picking a room

Guests book a *room type* ("Deluxe King"), not a room. The service tries the free rooms of that
type one by one, each attempt inside a `SAVEPOINT`. If another request took that room first, the
insert fails with error `23P01` (exclusion violation), the service rolls back to the savepoint and
tries the next room. Only when every room is taken does the guest get a `409 Conflict`.

## Retrying safely

Mobile networks drop responses. A client that retries a booking shouldn't book twice, so
`POST /bookings` accepts an `Idempotency-Key` header, backed by `UNIQUE (user_id, idempotency_key)`.
A retry returns the original booking, and even two *simultaneous* retries resolve to one booking.

## Proving it

The end-to-end suite fires 20 booking requests in parallel at a room type with 3 rooms. The
expected result is exactly 3 bookings and 17 conflicts, every time. A test like that is worth more
than any amount of reasoning about locks, because it fails loudly if someone later "simplifies"
the booking code.

## Also in the box

Swagger docs at `/docs`, role-based access (guests vs. admins), validation errors as `422`
with field details, and a Docker smoke test in CI.
