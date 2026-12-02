// Building blocks the MDX pages use. Every one is a shadcn component underneath.
import { Children, isValidElement, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { CheckIcon, CopyIcon, InfoIcon } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useChecks } from '../checks'
import { checklists, Inline, type Checklist } from './checklists'

export const textOf = (n: ReactNode): string =>
  typeof n === 'string' || typeof n === 'number'
    ? String(n)
    : Array.isArray(n)
      ? n.map(textOf).join('')
      : isValidElement<{ children?: ReactNode }>(n)
        ? textOf(n.props.children)
        : ''
export const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

const heading = (Tag: 'h2' | 'h3' | 'h4') => ({ children }: { children?: ReactNode }) => <Tag id={slug(textOf(children))}>{children}</Tag>

export const Section = ({ children }: { children: ReactNode }) => (
  <Card className="mb-4">
    <CardContent className="prose-tcf">{children}</CardContent>
  </Card>
)
export const Panel = ({ children }: { children: ReactNode }) => <div className="prose-tcf rounded-lg border bg-muted/30 p-4">{children}</div>
export const Note = ({ children }: { children: ReactNode }) => (
  <Alert className="my-3">
    <InfoIcon />
    <AlertDescription className="prose-tcf text-foreground">{children}</AlertDescription>
  </Alert>
)
export const Grid = ({ children }: { children: ReactNode }) => (
  <div className="my-3 grid items-start gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))] [&>*]:my-0">{children}</div>
)
export const Wide = ({ children }: { children: ReactNode }) => <div className="[&_table]:min-w-[560px]">{children}</div>
export const Chip = ({ children }: { children: ReactNode }) => <Badge variant="secondary">{children}</Badge>
export const Tag = ({ children }: { children: ReactNode }) => <Badge variant="outline" className="text-muted-foreground">{children}</Badge>
export const Muted = ({ children }: { children: ReactNode }) => <p className="text-muted-foreground">{children}</p>
export const Bar = ({ w }: { w: number }) => <span aria-hidden className="mr-2 inline-block h-1.5 rounded-full bg-primary align-middle" style={{ width: w }} />

export function Topic({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <Accordion type="single" collapsible defaultValue={open ? 'x' : undefined} className="my-2 scroll-mt-20 rounded-lg border px-4" id={slug(title)} data-topic={title}>
      <AccordionItem value="x">
        <AccordionTrigger className="py-3 text-[0.9375rem] font-semibold hover:no-underline">{title}</AccordionTrigger>
        <AccordionContent className="prose-tcf pb-4 text-[0.9375rem]">{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function Tpl({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => setState('ok'), () => setState('fail'))
      .finally(() => setTimeout(() => setState('idle'), 1500))
  return (
    <div className="relative my-3 rounded-lg border bg-muted/50">
      <Button variant="outline" size="sm" onClick={copy} className="absolute top-2 right-2 h-7 gap-1.5 bg-background px-2 text-xs" aria-label="Copy template text">
        {state === 'ok' ? <CheckIcon /> : <CopyIcon />}
        {state === 'ok' ? 'Copied' : state === 'fail' ? 'Copy failed' : 'Copy'}
      </Button>
      <div className="p-4 pr-24 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</div>
    </div>
  )
}

// ```tpl fences become copyable template blocks; any other fence stays a plain block
function Pre({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children)[0]
  if (isValidElement<{ className?: string; children?: ReactNode }>(code)) {
    const text = textOf(code.props.children).replace(/\n$/, '')
    if (code.props.className?.includes('language-tpl')) return <Tpl text={text} />
    return <pre className="my-3 overflow-x-auto rounded-lg border bg-muted/50 p-4 font-mono text-[0.8125rem]">{text}</pre>
  }
  return <pre>{children}</pre>
}

const right = (style?: CSSProperties) => style?.textAlign === 'right'
const cellCls = (style?: CSSProperties) => cn('align-top whitespace-normal', right(style) && 'text-right tabular-nums whitespace-nowrap')

export function CheckTable({ id }: { id: keyof typeof checklists }) {
  const { ticks, toggle } = useChecks()
  const list: Checklist = checklists[id]
  return (
    <div className="my-3 overflow-hidden rounded-lg border">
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

// A personal answer the learner writes once and keeps (saved in this browser)
export function Answer({ id, label, hint }: { id: string; label: string; hint?: string }) {
  const key = `tcf-answer-${id}`
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? ''
    } catch {
      return ''
    }
  })
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  return (
    <div className="my-4 grid gap-1.5">
      <label htmlFor={key} className="text-[0.9375rem] font-semibold">{label}</label>
      {hint && <p className="!my-0 text-sm text-muted-foreground">{hint}</p>}
      <Textarea
        id={key}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          try {
            localStorage.setItem(key, e.target.value)
          } catch {
            /* private mode */
          }
        }}
        className="min-h-24 text-[0.9375rem]"
      />
      <span className="text-right text-xs text-muted-foreground tabular-nums">{words} words · saved in this browser</span>
    </div>
  )
}

export const mdxComponents = {
  Section, Panel, Note, Grid, Wide, Chip, Tag, Muted, Bar, Topic, CheckTable, Answer,
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),
  pre: Pre,
  table: ({ children }: ComponentProps<'table'>) => (
    <div className="my-3 overflow-hidden rounded-lg border">
      <Table>{children}</Table>
    </div>
  ),
  thead: (p: ComponentProps<'thead'>) => <TableHeader {...p} />,
  tbody: (p: ComponentProps<'tbody'>) => <TableBody {...p} />,
  tr: (p: ComponentProps<'tr'>) => <TableRow {...p} />,
  th: ({ style, children }: ComponentProps<'th'>) => <TableHead className={cellCls(style)}>{children}</TableHead>,
  td: ({ style, children }: ComponentProps<'td'>) => <TableCell className={cellCls(style)}>{children}</TableCell>,
}
