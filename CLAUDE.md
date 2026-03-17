# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Desktop app (Electron) for managing blog content in the `Cioscos/blog-content` repository. Provides a GUI for creating/editing bilingual (IT/EN) markdown posts with frontmatter, draft system, footnote assistant, and git commit+push automation.

## Commands

```bash
npm run dev          # Start Electron app in development mode (HMR)
npm run build        # TypeScript check + electron-vite production build
npm run start        # Preview production build
npm run lint         # ESLint
npm run format       # Prettier
npm run typecheck    # TypeScript check (node + web)
```

No test framework is configured.

## Architecture

**Electron app** with three process layers:

- **Main process** (`src/main/`) — Node.js backend: file I/O, git operations, config persistence
- **Preload** (`src/preload/`) — contextBridge exposing typed API (`window.api`) to renderer
- **Renderer** (`src/renderer/`) — React UI with Zustand state management

### Main process services (`src/main/services/`)

- `configService.ts` — reads/writes JSON config in Electron userData (repo path, git author)
- `postService.ts` — CRUD for posts, frontmatter serialization, readTime calculation, slug generation, tag aggregation
- `gitService.ts` — hybrid git: isomorphic-git for local ops (status, add, commit), system git via child_process for network ops (push, pull via SSH)

### IPC channels (`src/main/ipc/`)

- `fileHandlers.ts` — `posts:list`, `posts:read`, `posts:write`, `posts:delete`, `posts:calculate-read-time`, `posts:generate-slug`, `posts:all-tags`
- `gitHandlers.ts` — `git:status`, `git:commit-and-push`, `git:pull`
- `configHandlers.ts` — `config:get`, `config:set`

### Renderer (`src/renderer/src/`)

- **State**: Zustand store (`store/editorStore.ts`) — centralized editor state with dirty tracking
- **Pages**: `EditorPage.tsx` (main editor view), `SettingsPage.tsx` (config)
- **Components**: `Layout`, `Sidebar`, `PostListItem`, `MarkdownEditor` (CodeMirror 6 wrapper with imperative ref), `FrontmatterForm`, `TagInput`, `EditorToolbar`, `FootnoteDialog`, `GitStatusBar`, `ConfirmDialog`
- **Hooks**: `usePosts`, `usePost`, `useGitStatus`, `useTags`

### Shared types (`src/shared/types.ts`)

Types used by both main and renderer: `PostFrontmatter`, `PostFile`, `PostPair`, `AppConfig`, `GitFileStatus`

## Key patterns

- **Frontmatter serialization** — manual string construction (not YAML serializer) to match the exact format expected by the portfolio parser
- **Draft system** — `draft: true` in frontmatter; Save writes to disk without commit, Publish removes draft flag + commit + push
- **Footnote assistant** — scans content for highest `[^N]`, auto-increments, inserts inline ref at cursor + appends to `## References` section
- **ReadTime** — auto-calculated on content change (debounce 500ms), based on 200 words/min
- **Slug** — auto-generated from IT title using `slugify`

## Design tokens (from portfolio)

Same tokens as `my-portfolio/src/index.css`, defined in `src/renderer/src/index.css`:
- **Backgrounds**: `bg-primary` (#0a0a0f), `bg-secondary` (#12121a), `bg-glass` (rgba)
- **Accents**: `neon-cyan` (#00f0ff), `neon-magenta` (#ff00e5), `neon-green` (#39ff14)
- **Fonts**: Space Grotesk (heading), Inter (body), Fira Code (mono)

## TypeScript

Two tsconfig targets:
- `tsconfig.node.json` — main + preload + shared
- `tsconfig.web.json` — renderer + shared (path aliases: `@renderer/*`, `@shared/*`)

## WSL2 / Display

Hardware acceleration is disabled (`app.disableHardwareAcceleration()`) for VcXsrv compatibility on WSL2. Requires `DISPLAY=localhost:0` in the environment.

## Blog content format

Posts live in `~/Progetti/blog-content/posts/` as `{slug}.{it|en}.md`. Frontmatter must match:
```yaml
---
title: "Title"
date: "YYYY-MM-DD"
excerpt: "Excerpt"
tags: ["tag1", "tag2"]
readTime: N
---
```

## General instructions

- Always create a new branch before editing the code
- Always use Context7 MCP if it makes sense
