---
title: 'Live timelines with Socket.io rooms (and a hashtag bug in Hindi)'
description: 'How Chirp pushes new posts, like counts and notifications in real time, why I used cursor pagination, and a Unicode lesson from a hashtag regex.'
pubDate: 2026-12-13
tags: [node, socketio, mongodb, realtime, testing]
project: chirp
---

Chirp is a microblog: post, reply, like, follow, and see it all update live. It's built with
Express, Socket.io, MongoDB and React.

## Rooms do the routing

Every connected user joins a room named `user:<id>`. Viewing a post joins `post:<id>`. That's
enough to route every live event:

- **New post:** emit to the author's room and each follower's room.
- **Like or reply counts:** emit to `post:<id>`, so only people looking at that post get it.
- **Notifications:** emit to the recipient's `user:<id>` room.

Socket.io sends one event to many rooms without duplicates, so a user who is both the author and a
follower gets the post once.

This is *fan-out on write* for connected users. For accounts with millions of followers you'd
switch to fan-out on read, which the timeline API already supports, since it queries the posts of
the accounts you follow.

## Cursor pagination

Timelines use a cursor (the id of the last post you saw) instead of `?page=3`. MongoDB ObjectIds
sort by creation time, so "ids smaller than this one" means "older than this post". With page
numbers, new posts arriving at the top shift everything down and you see duplicates while
scrolling; with a cursor you don't.

## The hashtag bug

Hashtags are extracted with a regex using Unicode property classes. My first version was
`[\p{L}\p{N}_]`: letters, numbers, underscore. A test with a Hindi hashtag came back cut off
half-way.

Devanagari vowel signs, such as the ी in हिंदी, aren't *letters* (`\p{L}`). They're *combining
marks* (`\p{M}`). Adding `\p{M}` fixed it. It's a good reminder to test with more than ASCII,
especially when your users write in many languages.

## Testing real-time behaviour

The Playwright test runs against the real Docker stack with **two browser sessions** as two
users. Bob follows Alice, Alice posts, and the test checks the post arrives in Bob's browser
without a reload; then Bob likes and replies, and Alice sees the counts and notifications update. The CI
run also saves a screenshot to the repository, so the README always shows the current UI.
