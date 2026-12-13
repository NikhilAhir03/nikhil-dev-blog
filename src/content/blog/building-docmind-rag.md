---
title: 'Building DocMind: answers about your documents, with citations'
description: 'How I split a RAG app into a Laravel app and a NestJS AI service, why chunks never cross a page, and how I measure answer quality in CI.'
pubDate: 2026-12-13
tags: [ai, rag, laravel, nestjs, postgres]
project: docmind
---

DocMind lets you upload PDFs, Word files and Markdown, ask questions about them, and get answers
where every `[n]` opens the exact page and passage it came from. This post covers the decisions
that mattered most.

## Two services, one job each

The app is split in two:

- **Laravel** owns everything about *people*: accounts, uploads, conversations, limits and cost tracking.
- **NestJS** owns everything about *text*: extraction, chunking, embeddings, search and talking to the model.

They talk over internal HTTP signed with HMAC, so the AI service never trusts a request just because
it arrived. Uploads go through a Redis queue, and a scheduled job re-sends documents that got stuck.
Laravel already does all of that well; NestJS suits the streaming, typed AI side.

## Chunks never cross a page

Most RAG demos chunk the whole document as one long string. That makes citations vague: a chunk
might start on page 3 and end on page 4. DocMind extracts PDFs page by page and never lets a chunk
cross a page boundary, so a citation can always say *page 4* and highlight the passage.

## Hybrid search

Embeddings are great at meaning and bad at exact strings. Ask about error `E-204` and a purely
vector search may return a paragraph about *errors in general*. So retrieval runs two searches in
Postgres, pgvector cosine similarity and full-text search, and merges them with
**Reciprocal Rank Fusion**. Everything lives in one database; there's no separate vector store to run.

## Citations even when the model forgets

Small models often drop the `[n]` markers they were asked for. When that happens, DocMind matches
each sentence of the answer back to the passage it most likely came from and adds the citation
itself. A citation that's merely *probably* right is still far more useful than none, and the
tests pin down how the matching behaves.

## Measuring instead of guessing

An evaluation harness asks 31 questions about three documents, including questions the documents
can't answer, and scores retrieval (hit@1, hit@5, mean reciprocal rank), whether the answer
contains the expected facts, whether it cites a correct passage, and whether it says "not found"
when it should. It runs in CI with quality gates, both fully offline and with real open models
through Ollama.

It's a small benchmark, and I say so in the README, but it caught regressions while I changed the
chunker and prompts, which is exactly its job.

## Running without API keys

By default DocMind runs fully offline: hashed embeddings and an "answerer" that quotes the best
sentences. That keeps development, CI and demos free. Setting a few environment variables switches
to OpenAI, Anthropic or Ollama, and a separate CI workflow checks each provider's client against a
real model.

## What I'd do next

Reranking with a cross-encoder, and a bigger, messier evaluation set made from real user questions.
