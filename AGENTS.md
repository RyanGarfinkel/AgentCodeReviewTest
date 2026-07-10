# Dictionary App

A simple, single-page Next.js app for looking up word definitions.

## What it does

Users type a word into a search box and the app fetches its definition,
phonetics, and part of speech from [dictionaryapi.dev](https://dictionaryapi.dev)
and displays the result on the page.

## Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

## Structure

- `app/page.tsx` — the single page: search input, results display, and
  fetch logic for the dictionary API
- `app/layout.tsx` — root layout
- `app/globals.css` — global styles

## API

Requests go to `https://api.dictionaryapi.dev/api/v2/entries/en/<word>`.
No API key is required.

## Code style

- Tabs for indentation, not spaces
- Opening braces on a new line for functions, `if` statements, classes,
  and loops — except arrow function variables, which keep the brace on
  the same line (`const doSomething = () => {`)
- No space between `if` and `(`
- One-line `if` statements skip braces entirely
- Imports ordered by statement length, longest first — no grouping by
  third-party vs. local
- Ignore any console logs
- Avoid comments; only add them where intent genuinely isn't obvious
  from the code
- Keep the page and its tests colocated in `app/`; don't split into
  extra components/directories unless the file actually grows large
