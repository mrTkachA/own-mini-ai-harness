# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm start` — run the REPL (`node --env-file-if-exists=.env index.ts`). Node runs the TypeScript directly (native type stripping); there is no build step.
- `npm run debug` — same, with `--inspect`.
- `npm run typecheck` — `tsc` (noEmit). No tests or linter are configured.

## Architecture

Small learning project: a terminal chat REPL over an OpenAI-compatible **Responses API** endpoint.

- `index.ts` — readline loop; each input line is sent to `aiAdapter.ask()` as a single-message array and the reply is printed. Conversation history is not kept between turns.
- `ai-adapter.ts` — `aiAdapter.ask(messages)` does a raw `fetch` POST to `API_URL` (no OpenAI SDK at runtime; `openai` is only imported for the `Response` type) with `{model, input: messages}`. The `Message` type is the shared contract.
- Known rough edges: `content` is currently set to `data.output as any` (the raw output array, not extracted text — marked `todo`), and a stray `debugger` statement is left in `ask`.

## Config

Env vars are read from `.env` (gitignored): `API_URL` (full Responses endpoint URL), `OPEN_AI_KEY`, `AI_MODEL`. They are read once at module load in `ai-adapter.ts`.

## TypeScript constraints

Strict ESM (`"type": "module"`, `module: nodenext`) with `erasableSyntaxOnly` and `verbatimModuleSyntax`: no enums/namespaces/parameter properties, use `import type` for types, and import local files with the `.ts` extension (e.g. `./ai-adapter.ts`).
