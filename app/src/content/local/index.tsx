// Only on your computer. App.tsx imports this lazily behind `import.meta.env.DEV`,
// so the website build never includes the plan, the Today view or the countdown.
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { mdxComponents } from '../components'
import { ChecksProvider, useChecks } from './checks'
import { datedRows, Inline } from './checklists'
import Plan from './plan.mdx'

const EXAM = new Date(2026, 11, 15)
const startOfToday = () => {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}
const countdown = () => {
  const d = Math.round((EXAM.getTime() - startOfToday().getTime()) / 864e5)
  return d > 1 ? `${d} days to the exam` : d === 1 ? '1 day to the exam' : d === 0 ? 'Exam today' : 'Exam done'
}
const fmt = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

function Overall() {
  const { ticks } = useChecks()
  const done = datedRows.filter((r) => ticks[r.key]).length
  return (
    <div className="mb-8 grid max-w-sm gap-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">Tue 15 Dec · {countdown()}</span>
        <span className="text-muted-foreground tabular-nums">{done} / {datedRows.length} ticked</span>
      </div>
      <Progress value={(done / datedRows.length) * 100} aria-label="Plan progress" />
    </div>
  )
}

function Today() {
  const { ticks, toggle } = useChecks()
  const today = startOfToday()
  let rows = datedRows.filter((r) => r.from <= today && today <= r.to)
  let label = 'On the plan today'
  if (!rows.length) {
    const next = datedRows.filter((r) => r.from > today).sort((a, b) => +a.from - +b.from)[0]
    rows = next ? datedRows.filter((r) => +r.from === +next.from) : []
    label = next ? `Nothing scheduled today. Next up: ${fmt(next.from)}` : 'The plan is finished.'
  }
  const left = rows.filter((r) => !ticks[r.key]).length
  return (
    <>
      <p className="-mt-6 mb-4 text-muted-foreground">
        {fmt(today)} · {label}
        {rows.length > 0 && ` · ${left ? `${left} of ${rows.length} left` : 'all done'}`}
      </p>
      <Overall />
      <div className="grid gap-4">
        {rows.map((r) => (
          <Card key={r.key} className={ticks[r.key] ? 'opacity-60' : undefined}>
            <CardHeader className="flex flex-row items-start gap-3">
              <Checkbox id={r.key} className="mt-0.5" checked={!!ticks[r.key]} onCheckedChange={(v) => toggle(r.key, v === true)} />
              <label htmlFor={r.key} className="grid flex-1 cursor-pointer gap-1">
                <CardTitle className="text-base leading-snug">{r.group}</CardTitle>
                <span className="text-sm text-muted-foreground">{r.date}</span>
              </label>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
              {r.cells.map((c, i) => (
                <div key={i} className="min-w-0 text-[0.9375rem] leading-relaxed">
                  {r.cells.length === r.head.length - 1 && <div className="mb-1 text-xs font-medium text-muted-foreground">{r.head[i + 1]}</div>}
                  <Inline text={c} />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}

export default function Local({ view }: { view: 'today' | 'plan' }) {
  return (
    <ChecksProvider>
      {view === 'today' ? <Today /> : (
        <>
          <Overall />
          <div className="prose-tcf"><Plan components={mdxComponents} /></div>
        </>
      )}
    </ChecksProvider>
  )
}
