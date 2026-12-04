# TCF Canada study pack

A small React app for preparing the TCF Canada exam (target NCLC 7 / B2): reading and listening patterns, writing and speaking templates, grammar (including a full conjugation guide), vocabulary, and a page to write and keep your own answers.

## Run it

On Windows, double-click `start.bat`. It installs the dependencies the first time and opens the app in your browser.

Or from a terminal:

```
cd app
npm install
npm run dev
```

## Edit the content

Every page is an MDX file in `app/src/content/pages/`. The sidebar order is in `app/src/content/sections.ts`.

The dated study plan, the Today view and the countdown live in `app/src/content/local/`. They show only when you run the app on your computer (`npm run dev` or `start.bat`); the website build leaves them out. The tickable schedules are in `app/src/content/local/checklists.tsx`.

Your ticks and answers are saved in the browser (localStorage), not in the repo.
