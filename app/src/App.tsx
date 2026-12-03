import { useEffect, useState, type ComponentType } from 'react'
import { useTheme } from 'next-themes'
import {
  BookOpenTextIcon, CalendarDaysIcon, CalendarCheckIcon, CompassIcon, FileTextIcon, HashIcon,
  HeadphonesIcon, LanguagesIcon, ListTreeIcon, MicIcon, MoonIcon, NotebookPenIcon, PenLineIcon, SearchIcon, SunIcon, TargetIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton,
  SidebarMenuSubItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { datedRows, Inline } from './content/checklists'
import { mdxComponents } from './content/components'
import { buildHits } from './content/search'
import { sections } from './content/sections'
import { useChecks } from './checks'

const ICONS: Record<string, ComponentType> = {
  today: CalendarCheckIcon, overview: CompassIcon, plan: CalendarDaysIcon, lr: HeadphonesIcon,
  writing: PenLineIcon, speaking: MicIcon, grammar: BookOpenTextIcon, vocab: LanguagesIcon, answers: NotebookPenIcon, method: TargetIcon,
}

type Route = { section: string; sub?: string; anchor?: string }
const readHash = (): Route => {
  const [section = 'today', sub, anchor] = decodeURIComponent(location.hash.slice(1)).split('/')
  const s = sections.find((x) => x.id === section)
  if (!s) return { section: 'today' }
  return { section, sub: s.subs.length ? (s.subs.find((x) => x.id === sub)?.id ?? s.subs[0].id) : undefined, anchor }
}
const go = (r: Route) => {
  location.hash = [r.section, r.sub ?? (r.anchor ? '-' : ''), r.anchor ?? ''].filter(Boolean).join('/')
}

const EXAM = new Date(2026, 11, 15)
const startOfToday = () => {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}
const daysLeft = () => Math.round((EXAM.getTime() - startOfToday().getTime()) / 864e5)
const countdown = (d: number) => (d > 1 ? `${d} days to exam` : d === 1 ? '1 day to exam' : d === 0 ? 'Exam today' : 'Exam done')

function useRoute() {
  const [route, setRoute] = useState(readHash)
  useEffect(() => {
    const on = () => setRoute(readHash())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  // after each navigation: jump to the anchor (opening it if it is a closed topic) or to the top
  useEffect(() => {
    requestAnimationFrame(() => {
      const el = route.anchor && document.getElementById(route.anchor)
      if (!el) return scrollTo({ top: 0 })
      const trigger = el.querySelector<HTMLButtonElement>('[data-slot=accordion-trigger][aria-expanded=false]')
      if (el.dataset.slot === 'accordion' && trigger) trigger.click()
      el.scrollIntoView({ block: 'start' })
    })
  }, [route])
  return route
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  return (
    <Button variant="ghost" size="icon" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}

function Search({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [setOpen])
  const hits = open ? buildHits() : []
  const pick = (r: Route) => {
    setOpen(false)
    go(r)
  }
  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Search the study pack" description="Jump to any section, task or topic">
      <Command>
      <CommandInput placeholder="Search sections, tasks, grammar topics…" />
      <CommandList className="max-h-[min(420px,60vh)]">
        <CommandEmpty>Nothing matches. Try a French keyword, e.g. “subjonctif”.</CommandEmpty>
        <CommandGroup heading="Today">
          <CommandItem value="today what to do today" onSelect={() => pick({ section: 'today' })}>
            <CalendarCheckIcon /> Today’s tasks
          </CommandItem>
        </CommandGroup>
        {sections.map((s) => (
          <CommandGroup key={s.id} heading={s.label}>
            {hits.filter((h) => h.section === s.id).map((h, i) => {
              const sub = s.subs.find((x) => x.id === h.sub)
              const Icon = h.kind === 'page' ? FileTextIcon : h.kind === 'topic' ? ListTreeIcon : HashIcon
              return (
                <CommandItem key={i} value={`${s.label} ${sub?.label ?? ''} ${h.text} ${i}`} onSelect={() => pick(h)}>
                  <Icon />
                  <span className="truncate">{h.text}</span>
                  {h.kind !== 'page' && sub && <span className="ml-auto shrink-0 text-xs text-muted-foreground">{sub.label}</span>}
                </CommandItem>
              )
            })}
          </CommandGroup>
        ))}
      </CommandList>
      </Command>
    </CommandDialog>
  )
}

function AppSidebar({ route, onSearch }: { route: Route; onSearch: () => void }) {
  const { ticks } = useChecks()
  const { setOpenMobile } = useSidebar()
  const done = datedRows.filter((r) => ticks[r.key]).length
  const nav = (r: Route) => {
    setOpenMobile(false)
    go(r)
  }
  const d = daysLeft()
  return (
    <Sidebar variant="inset">
      <SidebarHeader className="gap-3">
        <div className="flex items-center gap-2.5 px-2 pt-1">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-[0.6875rem] font-bold tracking-wide text-primary-foreground">B2</div>
          <div className="grid leading-tight">
            <span className="text-sm font-semibold">TCF Canada</span>
            <span className="text-xs text-muted-foreground tabular-nums">Tue 15 Dec · {countdown(d)}</span>
          </div>
        </div>
        <Button variant="outline" className="h-9 justify-start gap-2 bg-background px-2.5 font-normal text-muted-foreground shadow-none" onClick={onSearch}>
          <SearchIcon />
          Search
          <Kbd className="ml-auto">{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</Kbd>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={route.section === 'today'} onClick={() => nav({ section: 'today' })}>
                <CalendarCheckIcon /> Today
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Study pack</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sections.map((s) => {
                const Icon = ICONS[s.id] ?? FileTextIcon
                return (
                  <SidebarMenuItem key={s.id}>
                    <SidebarMenuButton isActive={route.section === s.id && !s.subs.length} onClick={() => nav({ section: s.id })}>
                      <Icon /> {s.label}
                    </SidebarMenuButton>
                    {s.subs.length > 0 && (
                      <SidebarMenuSub>
                        {s.subs.map((sub) => (
                          <SidebarMenuSubItem key={sub.id}>
                            <SidebarMenuSubButton asChild isActive={route.section === s.id && route.sub === sub.id}>
                              <button type="button" className="w-full" onClick={() => nav({ section: s.id, sub: sub.id })}>{sub.label}</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="grid gap-2 rounded-lg border bg-background p-3">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium">Checklist</span>
            <span className="text-muted-foreground tabular-nums">{done} / {datedRows.length}</span>
          </div>
          <Progress value={(done / datedRows.length) * 100} aria-label="Checklist progress" />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

function Today() {
  const { ticks, toggle } = useChecks()
  const today = startOfToday()
  const fmt = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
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
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{fmt(today)}</h1>
        <p className="mt-1 text-muted-foreground">
          {label}
          {rows.length > 0 && ` · ${left ? `${left} of ${rows.length} left` : 'all done'}`}
        </p>
      </header>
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

export default function App() {
  const route = useRoute()
  const [searchOpen, setSearchOpen] = useState(false)
  const section = sections.find((s) => s.id === route.section)
  const sub = section?.subs.find((s) => s.id === route.sub)
  const Page = sub?.Page ?? section?.Page

  return (
    <SidebarProvider>
      <AppSidebar route={route} onSearch={() => setSearchOpen(true)} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur md:rounded-t-xl">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className={sub ? 'truncate text-muted-foreground' : 'truncate font-medium'}>{section?.label ?? 'Today'}</span>
            {sub && <><span className="text-muted-foreground">/</span><span className="truncate font-medium">{sub.label}</span></>}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Badge variant="outline" className="hidden tabular-nums sm:inline-flex">{countdown(daysLeft())}</Badge>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
              <SearchIcon />
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-24 sm:px-6">
          {section && (
            <div className="mb-5 grid gap-4">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{section.label}</h1>
              {section.subs.length > 0 && (
                <Tabs value={sub?.id} onValueChange={(v) => go({ section: section.id, sub: v })}>
                  <TabsList variant="line" className="h-auto max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto">
                    {section.subs.map((s) => <TabsTrigger key={s.id} value={s.id} className="h-7 flex-none">{s.label}</TabsTrigger>)}
                  </TabsList>
                </Tabs>
              )}
            </div>
          )}
          {Page ? (
            <div key={`${section?.id}/${sub?.id}`} className="prose-tcf">
              <Page components={mdxComponents} />
            </div>
          ) : (
            <Today />
          )}
        </main>
      </SidebarInset>
      <Search open={searchOpen} setOpen={setSearchOpen} />
    </SidebarProvider>
  )
}
