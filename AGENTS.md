# Agent guidelines

Rules for any AI agent working in this repository.

## Commits

- Commit regularly: make small, focused commits after each logical step instead of one large commit at the end.
- Never add a `Co-authored-by` trailer (or any other AI attribution trailer) to commit messages.
- Use conventional commit prefixes (`feat:`, `fix:`, `chore:`, `refactor:`, `style:`, `docs:`).

## Project

- Stack: Vite, React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), pnpm.
- Data is local-first (IndexedDB via `idb`); nothing is uploaded.
- Before committing, run `pnpm lint`, `pnpm test` and `pnpm build`.
