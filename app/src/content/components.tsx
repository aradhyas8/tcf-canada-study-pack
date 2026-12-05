// Building blocks the MDX pages use. Looks live in index.css (the `tcf-*` classes).
import { Children, cloneElement, isValidElement, useState, type ComponentProps, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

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
const H2 = heading('h2')
const H3 = heading('h3')
const H4 = heading('h4')

// What a unit is for, read from its heading or title. Practice is something to do; an example is something to read.
const PRACTICE = /^(practi[sc]e|test yourself|check\b|mixed (check|set)|step \d+ check|try it|come back)/i
const EXAMPLE = /^(worked example|model)/i

// An h4 and the block right after it are one unit (a "Worked example" heading and its text).
// A worked example written as a ```tpl block is labelled as an example, not a template.
function pairs(children: ReactNode) {
  const items = Children.toArray(children)
  const out: ReactNode[] = []
  for (let i = 0; i < items.length; i++) {
    const el = items[i], next = items[i + 1]
    if (isValidElement(el) && el.type === H4 && isValidElement(next)) {
      const kind = EXAMPLE.test(textOf(el)) ? 'example' : undefined
      out.push(
        <div key={i} className="tcf-pair">
          {el}
          {next.type === Pre && kind ? cloneElement(next as ReactElement<{ kind?: string }>, { kind }) : next}
        </div>,
      )
      i++
    } else out.push(el)
  }
  return out
}

// A section is cut into units at each h3: the heading and everything up to the next h3 read as one block.
export function Section({ children }: { children: ReactNode }) {
  const intro: ReactNode[] = []
  const units: { head: ReactElement; items: ReactNode[] }[] = []
  for (const el of Children.toArray(children)) {
    if (isValidElement(el) && el.type === H3) units.push({ head: el, items: [] })
    else (units.at(-1)?.items ?? intro).push(el)
  }
  return (
    <section className="tcf-section">
      {pairs(intro)}
      {units.map((u, i) => (
        <div key={`unit-${i}`} className="tcf-unit" data-kind={PRACTICE.test(textOf(u.head)) ? 'practice' : undefined}>
          {u.head}
          {pairs(u.items)}
        </div>
      ))}
    </section>
  )
}

// A study page runs in the order you use it. Each stage has a fixed heading, so every page reads the same way
// and On this page lists the stages. A page leaves out a stage it has nothing for.
const STAGES = {
  understand: 'Understand the task',
  method: 'Learn the method',
  model: 'See a model answer',
  practise: 'Practise',
  check: 'Check',
} as const
export const Stage = ({ step, children }: { step: keyof typeof STAGES; children: ReactNode }) => (
  <div className="tcf-stage" data-step={step}>
    <H2>{STAGES[step]}</H2>
    {children}
  </div>
)

// A panel holds one example or one task. Its bold first line is its title; a task panel (Try it alone, Come back) is practice.
export function Panel({ children }: { children: ReactNode }) {
  const title = textOf(Children.toArray(children).find(isValidElement)).trim()
  return <div className="tcf-panel" data-kind={PRACTICE.test(title) ? 'practice' : undefined}>{children}</div>
}
export const Note = ({ children }: { children: ReactNode }) => <div className="tcf-note">{children}</div>
export const Grid = ({ children }: { children: ReactNode }) => <div className="tcf-grid">{children}</div>
export const Wide = ({ children }: { children: ReactNode }) => <div className="tcf-wide">{children}</div>
export const Muted = ({ children }: { children: ReactNode }) => <p className="tcf-muted">{children}</p>
// A one-line tip in pencil handwriting. Keep it short: Caveat is hard to read at length.
export const MarginNote = ({ children }: { children: ReactNode }) => <p className="tcf-margin-note">{children}</p>

// A chip names a skill or task; a tag marks where an example comes from (real, invented) or is a plain label.
// Either one reading "Trap" gets the pencil-orange fill.
export const Chip = ({ children }: { children: ReactNode }) => <span className="tcf-chip" data-tag={slug(textOf(children))}>{children}</span>
export const Tag = ({ children }: { children: ReactNode }) => <span className="tcf-tag" data-tag={slug(textOf(children))}>{children}</span>
// w is a share in percent
export const Bar = ({ w }: { w: number }) => (
  <span aria-hidden className="tcf-bar"><span style={{ width: `${w}%` }} /></span>
)

export function Topic({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <Accordion type="single" collapsible defaultValue={open ? 'x' : undefined} className="tcf-topic" id={slug(title)} data-topic={title}>
      <AccordionItem value="x">
        <AccordionTrigger className="py-4 text-body font-semibold text-heading hover:no-underline">{title}</AccordionTrigger>
        <AccordionContent className="prose-tcf pb-6">{pairs(children)}</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function Tpl({ text, kind }: { text: string; kind?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => setState('ok'), () => setState('fail'))
      .finally(() => setTimeout(() => setState('idle'), 1500))
  return (
    <div className="tcf-tpl" data-kind={kind}>
      <div className="tcf-tpl-head">
        <span className="tcf-label">{kind === 'example' ? 'Worked example' : 'Template'}</span>
        <Button variant="ghost" size="sm" onClick={copy} className="h-8 gap-2 px-2 text-xs" aria-label="Copy template text">
          {state === 'ok' ? <CheckIcon /> : <CopyIcon />}
          {state === 'ok' ? 'Copied' : state === 'fail' ? 'Copy failed' : 'Copy'}
        </Button>
      </div>
      <div className="tcf-tpl-body">{text}</div>
    </div>
  )
}

// ```tpl fences become copyable template blocks; any other fence stays a plain block
function Pre({ children, kind }: { children?: ReactNode; kind?: string }) {
  const code = Children.toArray(children)[0]
  if (isValidElement<{ className?: string; children?: ReactNode }>(code)) {
    const text = textOf(code.props.children).replace(/\n$/, '')
    if (code.props.className?.includes('language-tpl')) return <Tpl text={text} kind={kind} />
    // my-4 as a utility outranks the first/last-child margin resets, so a code block keeps its space everywhere
    return <pre className="tcf-pre my-4">{text}</pre>
  }
  return <pre>{children}</pre>
}

const right = (style?: CSSProperties) => style?.textAlign === 'right'
// Cells line up with the 20px inset of panels and notes: 12px between columns, 20px at the table's edges.
const cellCls = (style?: CSSProperties) =>
  cn('px-3 align-top whitespace-normal first:pl-5 last:pr-5', right(style) && 'text-right tabular-nums whitespace-nowrap')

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
    <div className="my-6 grid gap-2">
      <label htmlFor={key} className="text-body font-semibold text-heading">{label}</label>
      {hint && <p className="my-0! text-compact text-muted-foreground">{hint}</p>}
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
        className="min-h-28 text-body"
      />
      <span className="text-right text-xs text-muted-foreground tabular-nums">{words} words · saved in this browser</span>
    </div>
  )
}

// A paragraph that is one whole bold sentence is a key takeaway: it is set as a statement, not as highlighted words.
function Para({ children }: { children?: ReactNode }) {
  const only = Children.toArray(children)
  const text = textOf(children).trim()
  const takeaway = only.length === 1 && isValidElement(only[0]) && only[0].type === 'strong' && /[.!]$/.test(text) && text.length > 40
  return <p className={takeaway ? 'tcf-takeaway' : undefined}>{children}</p>
}

export const mdxComponents = {
  Stage, Section, Panel, Note, Grid, Wide, Chip, Tag, Muted, MarginNote, Bar, Topic, Answer,
  h2: H2,
  h3: H3,
  h4: H4,
  p: Para,
  pre: Pre,
  table: ({ children }: ComponentProps<'table'>) => (
    <div className="tcf-table">
      <Table className="text-compact">{children}</Table>
    </div>
  ),
  thead: (p: ComponentProps<'thead'>) => <TableHeader {...p} />,
  tbody: (p: ComponentProps<'tbody'>) => <TableBody {...p} />,
  tr: (p: ComponentProps<'tr'>) => <TableRow {...p} />,
  th: ({ style, children }: ComponentProps<'th'>) => <TableHead className={cn(cellCls(style), 'h-auto bg-muted py-2 text-caption font-semibold')}>{children}</TableHead>,
  td: ({ style, children }: ComponentProps<'td'>) => <TableCell className={cn(cellCls(style), 'py-3')}>{children}</TableCell>,
}
