// Building blocks the MDX pages use. Looks live in index.css (the `tcf-*` classes).
import { Children, isValidElement, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { Skill } from './sections'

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

export const Section = ({ children }: { children: ReactNode }) => <section className="tcf-section">{children}</section>
export const Panel = ({ children }: { children: ReactNode }) => <div className="tcf-panel">{children}</div>
export const Note = ({ children }: { children: ReactNode }) => <div className="tcf-note">{children}</div>
export const Grid = ({ children }: { children: ReactNode }) => <div className="tcf-grid">{children}</div>
export const Wide = ({ children }: { children: ReactNode }) => <div className="[&_table]:min-w-[560px]">{children}</div>
export const Muted = ({ children }: { children: ReactNode }) => <p className="tcf-muted">{children}</p>

// A chip names a skill or task: its colour comes from the skill it names, else from the page
const chipSkill = (t: string): Skill | undefined =>
  /^(CE|Reading)\b/.test(t) ? 'ce' : /^(CO|Listening)\b/.test(t) ? 'co' : /^(EE|Writing)\b/.test(t) ? 'ee' : /^(EO|Speaking)\b/.test(t) ? 'eo' : undefined
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="tcf-chip" data-skill={chipSkill(textOf(children))}>{children}</span>
)
// A tag marks where an example comes from: real, invented, or a plain label
export const Tag = ({ children }: { children: ReactNode }) => <span className="tcf-tag" data-tag={slug(textOf(children))}>{children}</span>
// w is a share in percent
export const Bar = ({ w }: { w: number }) => (
  <span aria-hidden className="tcf-bar"><span style={{ width: `${w}%` }} /></span>
)

export function Topic({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <Accordion type="single" collapsible defaultValue={open ? 'x' : undefined} className="tcf-topic" id={slug(title)} data-topic={title}>
      <AccordionItem value="x">
        <AccordionTrigger className="px-4 py-3.5 text-[0.9375rem] font-semibold hover:no-underline">{title}</AccordionTrigger>
        <AccordionContent className="prose-tcf px-4 pb-4 text-[0.9375rem]">{children}</AccordionContent>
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
    <div className="tcf-tpl">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">Template</span>
        <Button variant="ghost" size="sm" onClick={copy} className="h-7 gap-1.5 px-2 text-xs" aria-label="Copy template text">
          {state === 'ok' ? <CheckIcon /> : <CopyIcon />}
          {state === 'ok' ? 'Copied' : state === 'fail' ? 'Copy failed' : 'Copy'}
        </Button>
      </div>
      <div className="p-4 whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</div>
    </div>
  )
}

// ```tpl fences become copyable template blocks; any other fence stays a plain block
function Pre({ children }: { children?: ReactNode }) {
  const code = Children.toArray(children)[0]
  if (isValidElement<{ className?: string; children?: ReactNode }>(code)) {
    const text = textOf(code.props.children).replace(/\n$/, '')
    if (code.props.className?.includes('language-tpl')) return <Tpl text={text} />
    return <pre className="my-4 overflow-x-auto rounded-xl border bg-muted/50 p-4 font-mono text-[0.8125rem]">{text}</pre>
  }
  return <pre>{children}</pre>
}

const right = (style?: CSSProperties) => style?.textAlign === 'right'
const cellCls = (style?: CSSProperties) => cn('align-top whitespace-normal', right(style) && 'text-right tabular-nums whitespace-nowrap')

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
    <div className="my-5 grid gap-1.5">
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
  Section, Panel, Note, Grid, Wide, Chip, Tag, Muted, Bar, Topic, Answer,
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),
  pre: Pre,
  table: ({ children }: ComponentProps<'table'>) => (
    <div className="tcf-table">
      <Table>{children}</Table>
    </div>
  ),
  thead: (p: ComponentProps<'thead'>) => <TableHeader {...p} />,
  tbody: (p: ComponentProps<'tbody'>) => <TableBody {...p} />,
  tr: (p: ComponentProps<'tr'>) => <TableRow {...p} />,
  th: ({ style, children }: ComponentProps<'th'>) => <TableHead className={cellCls(style)}>{children}</TableHead>,
  td: ({ style, children }: ComponentProps<'td'>) => <TableCell className={cellCls(style)}>{children}</TableCell>,
}
