# Bookify

A calm, local-first PDF reader. Highlight passages, collect quotes, leave notes, bookmark pages and resume exactly where you left off. Everything is stored in your browser (IndexedDB); nothing is uploaded.

## Getting started

Requires Node.js and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:8080
```

## Scripts

| Command        | What it does                       |
| -------------- | ---------------------------------- |
| `pnpm dev`     | Start the dev server               |
| `pnpm build`   | Production build into `dist/`      |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint`    | Lint with Biome                    |
| `pnpm format`  | Format with Biome                  |

## Stack

Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), react-pdf / pdf.js, pdf-lib, idb.
