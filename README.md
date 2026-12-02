# TCF Canada study pack

A small React app for preparing the TCF Canada exam (target NCLC 7 / B2): a 14-day plan with checklists, writing and speaking templates, grammar (including a full conjugation guide), vocabulary, and a page to write and keep your own answers.

## Run it

On Windows, double-click `start.bat`. It installs the dependencies the first time and opens the app in your browser.

Or from a terminal:

```
cd app
npm install
npm run dev
```

## Edit the content

Every page is an MDX file in `app/src/content/pages/`. The sidebar order is in `app/src/content/sections.ts`, and the tickable schedules are in `app/src/content/checklists.tsx`.

Your ticks and answers are saved in the browser (localStorage), not in the repo.
