# Create mode · Self-study material

Contents: What static material must do · Process · Page types · Page pattern · Anticipating doubts · Exercises and keys · Cold-reader check · Map of existing material · App conventions

## What static material must do

The learner reads alone; nobody will answer. So the page does the tutor's work:

- **Complete.** Everything the outcome needs is on the page: explanations, full worked examples, all answers with reasons. Never withhold an answer, cap the corrections, or stop to wait.
- **Self-contained.** Prerequisites are stated and supplied in a few lines, or linked to the exact page. Every term is defined at first use.
- **Ordered.** Each section uses only what came before.
- **Light to read.** Comprehensive does not mean crowded: one idea per section, short paragraphs, a table only for real comparisons. If there are two outcomes, make two pages.
- **Active.** It makes the reader predict, choose and produce, with keys closed.
- **Honest about memory.** It says when to return and what to do then.

## Process

1. **Gap.** What can the learner not do? Does a page already cover it? Use the map below. Extend or link rather than duplicate. Say what you found.
2. **Outcome.** "Without notes, the learner can … in … (task)."
3. **Cause.** Aim the page at the step that usually fails (`diagnosis.md`).
4. **Exit check first.** Write the unseen task that proves the outcome.
5. **Concept.** Fill the concept card (`concepts.md`). Choose the one idea that organises the page and the concept it connects to.
6. **Build back from the exit check:** exercises → worked example → explanation → prerequisites. Cut what the exit check does not need.
7. **Doubts.** Add them where they arise.
8. **Check.** Cold-reader check, French, counts, sources.
9. **Deliver** the whole page with its location proposed. Write into `app/` only if asked; then register in `sections.ts` and run `npm run build` in `app/`.

## Page types

| Type | Must include |
| --- | --- |
| **Concept** (grammar, sentence) | full pattern below |
| **Task** (EE, EO) | what the task asks, what is marked, moves, example with decisions, three levels of template, unfamiliar prompt |
| **Comprehension** (CE, CO) | routine, worked item showing the thinking, items with trap-labelled keys, what to do by label |
| **Vocabulary** | chunks by situation, meaning → French recall, reuse in a task |
| **Practice sheet** | warm-up, ladder, mixed, transfer, key with reasons, return dates |

Templates come in three levels on the same page: **full example → frame with slots → keywords only**. A slot that asks for a whole sentence says how to build it (core + link). End with a prompt the template does not fit exactly, and show how to bend it.

## Page pattern

1. **You will be able to…** one line, and the task it serves
2. **Before you start:** prerequisites, with a 3-item self-check and where to go if it fails
3. **The idea:** what it lets you say, when you need it, why it has this form
4. **See the difference:** look-alikes side by side; ask, then answer
5. **The decision:** one question; a small diagram or table if it helps
6. **How to build it:** steps from a known form
7. **How it connects:** two or three links to concepts already known
8. **Worked example:** an exam-sized problem with every decision written
9. **Doubts you may have**
10. **Practise:** rungs 1–5 (`practice.md`), key closed
11. **Use it somewhere new:** different topic, task or mode
12. **Alone:** unseen prompt, no notes, with a success list
13. **Come back:** what to recall and when

Short pages may merge sections; 1, 3, 5, 8, 9, 10, 12 and 13 stay.

## Anticipating doubts

Run through these and answer the ones a careful reader would have:

- What is it, in plain words? Is it the same as X?
- Why this and not the other? Is the other ever right?
- How do I know when to use it? What words signal it?
- What if the subject, the time or the sentence type changes?
- Are there exceptions I will meet at NCLC 7? (only those)
- Is it formal, spoken, written? Will it cost marks to avoid it?
- What will I probably get wrong, and how will I notice?

Answer with a contrast pair. Do not answer doubts nobody has.

## Exercises and keys

- Follow the ladder. At least half of the items ask for production from meaning.
- Mix the look-alikes before the end, unlabelled.
- **Key with reasons:** answer, why, and the likely wrong answer with its cause: "If you wrote *…*, you probably … → see section 5."
- Open answers: a model, plus a checklist that lets the learner judge their own version.
- Close keys with `<Topic title="Answers">` and repeat "write first, then open".
- "Come back" means new items or a blank-page rebuild, not rereading.

## Cold-reader check

Read as someone with only the listed prerequisites.

- Every term defined, linked or listed before use
- Every exercise solvable from what is above it
- Every example and key correct; for each item, try to defend every other option
- Every section leads to the next; nothing is needed from outside
- The exit check cannot be passed by copying an example
- Nothing that serves no outcome
- Word-limited texts counted, near the middle of the range, inside the limits by either count; exam facts sourced; invented examples marked

## Map of existing material

Pages are MDX in `app/src/content/pages/`. Sidebar order: `app/src/content/sections.ts`. Dated checklists: `app/src/content/checklists.tsx`.

| Area | Pages |
| --- | --- |
| Method, plan | `overview` `plan` `method` (criteria, 8 argument families, practice loop) |
| Writing | `writing-plan` (types, calendar, checklists) `writing-t1` `writing-t2` `writing-t3` |
| Speaking | `speaking-t1` `speaking-t2` `speaking-t3` `speaking-pron` |
| Grammar | `grammar-map` (which structure in which task) `grammar-conj` `grammar-past` `grammar-moods` `grammar-build` `grammar-errors` |
| Comprehension | `lr-plan` `lr-daily` (V/T/S/R labels) `lr-traps` (traps, question types, paraphrases) `ce-patterns` `co-patterns` (reading / listening: question families, routine, B2 rules, practice ladder) `lr-basics` (points, numbers, time budget) |
| Other | `vocab` `answers` (story bank, saved in the browser) |

## App conventions

- Components: `Section, Panel, Note, Grid, Wide, Chip, Tag, Muted, Topic, CheckTable, Answer` from `components.tsx`. Reuse them; add none without asking.
- Copyable French goes in a ```` ```tpl ```` fence. `Topic` is a closed accordion unless it has `open`.
- In running text French is in italics and wrong forms carry ✗. `<Chip>EE T3</Chip>` marks the task.
- Plain English explanations. Abbreviations: EE, EO, CO, CE, T1–T3.
- Sign examples `[ton prénom]` or with an invented name, never the learner's.
