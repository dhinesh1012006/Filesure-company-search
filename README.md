# FileSure Smart Company Finder
Searches 600 fictional companies by name, former name or number. Features: typo tolerance, state/status filters, sorting, pagination, details panel, two-company comparison, recent searches, copy number.

**Stack:** React, Vite, CSS, Tailwind, Fuse.js, Papa Parse, Lucide.
**Architecture:** `services/dataLoader.js` loads the CSV, `services/searchEngine.js` normalizes and ranks, `components/Results.jsx` shows results, `App.jsx` holds state.
**Ranking:** exact > suffix/spacing variant > partial > typo (Damerau-Levenshtein) > Fuse.js fallback. A number one character off is only shown as a possible match.

**Autocomplete:** `components/Autocomplete.jsx` (UI), `services/autocomplete.js` (ranking), 150 ms debounce, 8 suggestions. `tests/autocomplete.test.js` covers ranking and arrow-key index logic, not the rendered component.

## Run
`npm install`, then `npm run dev`. Test with `npm test`, build with `npm run build`.

## Testing
`npm test` prints results for manual review; it has no assertions and does not cover Fuse.js. Build, browser and mobile checks are not yet verified.

## Limitations
Client-side only; no export, theme toggle or URL routing; search input capped at 100 characters.

## Deploy
1. Create an empty GitHub repository.
2. `git init && git add . && git commit -m "FileSure" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`
3. On vercel.com choose Add New > Project, import the repo, keep the Vite preset, and Deploy.

## Demo checklist
Exact name, typo, former name (Everline Foods), number, filters, comparison, mobile filter drawer.

## AI chats
The `ai-chats/` folder holds the original, unedited Markdown exports of the AI conversations used on this project:
- [ChatGPT: company and assignment](ai-chats/chatgpt-filesure-company-and-assignment-2026-12-29.md)
- [Claude: app build](ai-chats/claude-filesure-app-build-2026-12-29.md)
