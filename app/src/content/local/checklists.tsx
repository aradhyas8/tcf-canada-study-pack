// The tickable schedules. Edit rows here; the Study plan page and the Today view both read them.
// Cells accept **bold** and *italic*. A row with fewer cells than columns spans the rest.
import { Fragment } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { useChecks } from './checks'

type Row = { date: string; note?: string; cells: string[] }
export type Checklist = { title: string; head: string[]; rows: Row[] }

export const checklists = {
  plan: {
    title: '16-day plan (≈3–4 h a day)',
    head: ['Days', 'Listening + Reading', 'Writing', 'Speaking'],
    rows: [
      {
        date: 'Mon 30 Nov – Sun 6 Dec',
        cells: [
          '2 Dec: full mock per section (baseline). 3–7 Dec: 30 **B1** CO + 30 B1 CE a day, Deduplicated, every miss reviewed. Details: Listening & Reading.',
          '1 Dec: baseline (full 60-minute combination). 2 Dec: correct it and start the error log. 3–6 Dec: one task type a day, as in the drill calendar (Writing → Types & checklist).',
          'Fill in **My answers** (T1 answers + 6 stories), then rehearse them aloud from keywords, never word for word. 2 T3 topics a day: 4 minutes each, recorded, then listen back.',
        ],
      },
      {
        date: 'Mon 7 – Sat 12 Dec',
        cells: [
          '8 Dec: mock 2. 9–12 Dec: 30–35 **B2** CO + 30–35 B2 CE a day, plus redoing misses.',
          '7–9 Dec: the remaining task types. 10 and 12 Dec: full 60-minute simulations. 11 Dec: your weakest type ×2.',
          'T2 role-plays: 3 a day (5 min 30 including 2 min prep, 10+ questions). T3: 1 topic a day, with someone pushing back on your opinion.',
        ],
      },
      {
        date: 'Sun 13 – Mon 14 Dec',
        cells: [
          '13 Dec: mock 3, then the whole Mistake Bank. 14 Dec: exam-eve list, paraphrase list and Trap sheet only. Sleep.',
          '13 Dec: rewrite your 2 weakest texts. 14 Dec: re-read your templates and corrected texts only.',
          'T1 answers aloud twice, then 2 favourite T3 topics.',
        ],
      },
      {
        date: 'Tue 15 Dec',
        cells: ['**Exam.** In comprehension, never leave a blank: there is no penalty for wrong answers, and the last questions are worth the most points.'],
      },
    ],
  },
  block: {
    title: 'Daily writing and speaking block (≈ 90 min), on top of listening and reading',
    head: ['Days', 'Writing (45 min)', 'Speaking (40 min)'],
    rows: [
      {
        date: 'Tue 1 – Wed 2 Dec',
        note: 'Calibration',
        cells: [
          'Full 60-minute combination (Nov 2026), timed 12 / 18 / 25 + 5 min checking. Get the AI score: that is your baseline.',
          'Full 12-minute run recorded (T1 2 min · T2 5 min 30 including prep · T3 4 min 30). Transcribe 1 minute. List your top 5 errors.',
        ],
      },
      {
        date: 'Thu 3 – Wed 9 Dec',
        note: 'Drilling by type',
        cells: [
          'One task type a day, following the drill calendar, using the practice loop. Weighted toward T3, the longest and hardest task.',
          'T3 ×2 (one argument family a day) + T2 ×1 (one scenario a day). T1: answer 3 interview questions aloud.',
        ],
      },
      {
        date: 'Thu 10 – Sun 13 Dec',
        note: 'Simulations',
        cells: [
          'Full 60-minute combination on 10 and 12 Dec. On the other days, drill your weakest type.',
          'Full 12-minute run on 11 and 13 Dec, ideally with a person (a friend, or an online tutor for 1–2 sessions). On the other days, T3 on random topics.',
        ],
      },
      {
        date: 'Mon 14 Dec',
        cells: ['Light day: re-read the error log, frames and argument bank. T1 answers aloud. 2 favourite T3 topics. No new material. Sleep.'],
      },
    ],
  },
  lr: {
    title: 'Day by day (same for listening and reading)',
    head: ['Day', 'Listening', 'Reading'],
    rows: [
      { date: 'Wed 2 Dec', cells: ['**Baseline:** one full timed mock exam per section. Label every miss V / T / S / R (see Daily session). Note your score.'] },
      { date: 'Thu 3 Dec', cells: ['30 B1', '30 B1'] },
      { date: 'Fri 4 Dec', cells: ['30 B1 + redo 2 Dec misses', '30 B1 + redo 2 Dec misses'] },
      { date: 'Sat 5 Dec', cells: ['30 B1 + redo 3 Dec misses', '30 B1 + redo 3 Dec misses'] },
      { date: 'Sun 6 Dec', cells: ['30 B1 + redo 4 Dec misses', '30 B1 + redo 4 Dec misses'] },
      { date: 'Mon 7 Dec', cells: ['30 B1 + redo 5 Dec misses', '30 B1 + redo 5 Dec misses'] },
      { date: 'Tue 8 Dec', cells: ['**Mock 2:** full timed mock exam per section. Compare with 2 Dec. Count your labels: which letter is most common? Shift the extra time there.'] },
      { date: 'Wed 9 Dec', cells: ['30–35 B2 + redo 6–7 Dec misses', '30–35 B2 + redo 6–7 Dec misses'] },
      { date: 'Thu 10 Dec', cells: ['30–35 B2 + redo 8 Dec misses', '30–35 B2 + redo 8 Dec misses'] },
      { date: 'Fri 11 Dec', cells: ['30–35 B2 + redo 9 Dec misses', '30–35 B2 + redo 9 Dec misses'] },
      { date: 'Sat 12 Dec', cells: ['30–35 B2 + redo 10 Dec misses', '30–35 B2 + redo 10 Dec misses'] },
      { date: 'Sun 13 Dec', cells: ['**Mock 3**, then redo the whole Mistake Bank. Anything missed again goes on your exam-eve list.'] },
      { date: 'Mon 14 Dec', cells: ['**Light day.** Re-read the exam-eve list, the paraphrase list and the Trap sheet. No new questions. Sleep.'] },
      { date: 'Tue 15 Dec', cells: ['**Exam.** Never leave a blank.'] },
    ],
  },
  gram: {
    title: 'Grammar kit: 20 minutes a day, 2–8 Dec',
    head: ['Day', 'Learn', 'Sub-tab'],
    rows: [
      { date: 'Wed 2 Dec', cells: ['Conjugation steps 1–4: persons, the 3 groups, présent of the irregular verbs, the 4 keys', 'Conjugation'] },
      { date: 'Thu 3 Dec', cells: ['Passé composé vs imparfait, plus-que-parfait, *après avoir*, *depuis*. Forms: Conjugation steps 5–6', 'Conjugation + Past & future'] },
      { date: 'Fri 4 Dec', cells: ['Futur, conditionnel, the 3 *si* patterns, conditionnel passé. Forms: Conjugation steps 7 and 10', 'Conjugation + Past & future + Conditionnel'] },
      { date: 'Sat 5 Dec', cells: ['Subjonctif: triggers, the 7 irregulars, when **not** to use it. Forms: Conjugation step 8', 'Conjugation + Conditionnel · si · subjonctif'] },
      { date: 'Sun 6 Dec', cells: ['Join ideas: connectors, gérondif, *ce qui*, comparing', 'Sentence builders'] },
      { date: 'Mon 7 Dec', cells: ['Relative pronouns, *lui / y / en*, mise en relief', 'Pronouns & emphasis'] },
      { date: 'Tue 8 Dec', cells: ['Questions and reported speech. Then test yourself on the 14 top mistakes; from 9 Dec, 5 minutes of recall a day.', 'Ask & report + Top mistakes'] },
    ],
  },
} satisfies Record<string, Checklist>

// **bold** and *italic* only
export function Inline({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((p, i) =>
    p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('*') && p.length > 1 ? <i key={i}>{p.slice(1, -1)}</i> : <Fragment key={i}>{p}</Fragment>,
  )
}

// "Mon 30 Nov – Sun 6 Dec", "Mon 7 – Sat 12 Dec", "Thu 3 Dec" -> [from, to]
const MONTHS: Record<string, number> = { Nov: 10, Dec: 11 }
export function parseRange(text: string): [Date, Date] | null {
  const parts = [...text.matchAll(/\b(\d{1,2})(?:\s+(Nov|Dec))?\b/g)]
  const lastMonth = parts.findLast((p) => p[2])?.[2]
  if (!parts.length || !lastMonth) return null
  const day = (p: RegExpMatchArray) => new Date(2026, MONTHS[p[2] ?? lastMonth], +p[1])
  return [day(parts[0]), day(parts[parts.length - 1])]
}

export type DatedRow = Row & { key: string; group: string; head: string[]; from: Date; to: Date }
export const datedRows: DatedRow[] = Object.entries(checklists).flatMap(([id, l]) =>
  l.rows.flatMap((r: Row, i) => {
    const range = parseRange(r.date)
    return range ? [{ ...r, key: `${id}-${i + 1}`, group: l.title, head: l.head, from: range[0], to: range[1] }] : []
  }),
)

export function CheckTable({ id }: { id: keyof typeof checklists }) {
  const { ticks, toggle } = useChecks()
  const list: Checklist = checklists[id]
  return (
    <div className="tcf-table">
      <Table className="min-w-[560px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"><span className="sr-only">Done</span></TableHead>
            {list.head.map((h) => <TableHead key={h}>{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.rows.map((r, i) => {
            const key = `${id}-${i + 1}`
            const done = !!ticks[key]
            const span = list.head.length - r.cells.length
            return (
              <TableRow key={key} data-state={done ? 'selected' : undefined}>
                <TableCell className="align-top">
                  <Checkbox checked={done} onCheckedChange={(v) => toggle(key, v === true)} aria-label={`Done: ${r.date}`} />
                </TableCell>
                <TableCell className={cn('min-w-28 align-top font-medium whitespace-normal', done && 'text-muted-foreground')}>
                  {r.date}
                  {r.note && <div className="font-semibold">{r.note}</div>}
                </TableCell>
                {r.cells.map((c, j) => (
                  <TableCell key={j} colSpan={j === r.cells.length - 1 ? span : undefined} className={cn('align-top whitespace-normal', done && 'text-muted-foreground line-through decoration-muted-foreground/40')}>
                    <Inline text={c} />
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
