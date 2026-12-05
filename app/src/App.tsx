import { lazy, Suspense, useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import {
  ArrowLeftIcon, ArrowRightIcon, BookAIcon, BookOpenIcon, CalendarCheckIcon, CalendarRangeIcon, CompassIcon, FileTextIcon, GraduationCapIcon,
  HashIcon, LanguagesIcon, ListTreeIcon, MicIcon, MoonIcon, NotebookPenIcon, PenLineIcon, SearchIcon, SunIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton,
  SidebarMenuSubItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'
import { mdxComponents } from './content/components'
import { buildHits } from './content/search'
import { sections } from './content/sections'

// The study plan, Today view and countdown run only on your computer (`npm run dev`).
// In the website build DEV is false, so this import and everything behind it are left out.
const Local = import.meta.env.DEV ? lazy(() => import('./content/local')) : null
const LOCAL = Local ? ([{ id: 'today', label: 'Today' }, { id: 'plan', label: 'Study plan' }] as const) : []
type LocalId = 'today' | 'plan'
const isLocal = (id: string): id is LocalId => LOCAL.some((l) => l.id === id)
const HOME = Local ? 'today' : 'overview'

type Route = { section: string; sub?: string; anchor?: string }
const readHash = (): Route => {
  const [section = HOME, sub, anchor] = decodeURIComponent(location.hash.slice(1)).split('/')
  if (isLocal(section)) return { section }
  const s = sections.find((x) => x.id === section)
  if (!s) return { section: HOME }
  return { section, sub: s.subs.length ? (s.subs.find((x) => x.id === sub)?.id ?? s.subs[0].id) : undefined, anchor }
}
const href = (r: Route) => '#' + [r.section, r.sub ?? (r.anchor ? '-' : ''), r.anchor ?? ''].filter(Boolean).join('/')
const go = (r: Route) => {
  location.hash = href(r)
}

// every page in reading order, for previous / next
const pages: (Route & { label: string })[] = sections.flatMap((s) =>
  s.subs.length ? s.subs.map((p) => ({ section: s.id, sub: p.id, label: p.label })) : [{ section: s.id, label: s.label }],
)
// sidebar order (local views first), for the quick actions
const allPages: (Route & { label: string })[] = [...LOCAL.map((l) => ({ section: l.id, label: l.label })), ...pages]
const pageIndex = (r: Route, list = pages) => list.findIndex((p) => p.section === r.section && p.sub === r.sub)

const ICONS: Record<string, typeof FileTextIcon> = {
  today: CalendarCheckIcon, plan: CalendarRangeIcon, overview: CompassIcon, method: GraduationCapIcon, lr: BookOpenIcon,
  writing: PenLineIcon, speaking: MicIcon, grammar: BookAIcon, vocab: LanguagesIcon, answers: NotebookPenIcon,
}
const iconFor = (id: string) => ICONS[id] ?? FileTextIcon
const MOD_K = /Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'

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

function Search({ open, setOpen, route }: { open: boolean; setOpen: (v: boolean) => void; route: Route }) {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  const i = pageIndex(route, allPages)
  const prev = i > 0 ? allPages[i - 1] : undefined
  const next = i >= 0 ? allPages[i + 1] : undefined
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
  const toggleTheme = () => {
    setOpen(false)
    setTheme(dark ? 'light' : 'dark')
  }
  return (
    <CommandDialog className="bg-popover-glass backdrop-blur-glass" open={open} onOpenChange={setOpen} title="Search the study pack" description="Jump to any section, task or topic">
      <Command className="bg-transparent">
      <CommandInput placeholder="Search sections, tasks, grammar topics…" />
      <CommandList className="max-h-search">
        <CommandEmpty className="px-4 text-left">Nothing matches. Try a French keyword, e.g. “subjonctif”.</CommandEmpty>
        <CommandGroup heading="Quick actions">
          {Local && (
            <CommandItem value="Go to Today" onSelect={() => pick({ section: 'today' })}>
              <CalendarCheckIcon />
              Go to Today
            </CommandItem>
          )}
          {next && (
            <CommandItem value="Next page" keywords={[next.label]} onSelect={() => pick(next)}>
              <ArrowRightIcon />
              Next page
              <span data-slot="command-shortcut" className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{next.label}</span>
            </CommandItem>
          )}
          {prev && (
            <CommandItem value="Previous page" keywords={[prev.label]} onSelect={() => pick(prev)}>
              <ArrowLeftIcon />
              Previous page
              <span data-slot="command-shortcut" className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{prev.label}</span>
            </CommandItem>
          )}
          <CommandItem value="Toggle dark mode" keywords={['switch', 'theme', 'light', 'dark', 'mode']} onSelect={toggleTheme}>
            {dark ? <SunIcon /> : <MoonIcon />}
            {dark ? 'Switch to light mode' : 'Switch to dark mode'}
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
                  {h.kind !== 'page' && sub && <span data-slot="command-shortcut" className="ml-auto shrink-0 text-xs text-muted-foreground">{sub.label}</span>}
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

function AppSidebar({ route }: { route: Route }) {
  const { setOpenMobile } = useSidebar()
  const nav = (r: Route) => {
    setOpenMobile(false)
    go(r)
  }
  return (
    <Sidebar>
      <SidebarHeader className="gap-3">
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">B2</div>
          <div className="grid leading-tight">
            <span className="text-sm font-semibold text-sidebar-accent-foreground">TCF Canada</span>
            <span className="text-xs">Study pack</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Study pack">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {LOCAL.map((l) => {
                const Icon = iconFor(l.id)
                return (
                  <SidebarMenuItem key={l.id}>
                    <SidebarMenuButton isActive={route.section === l.id} aria-current={route.section === l.id ? 'page' : undefined} className="tcf-nav" onClick={() => nav({ section: l.id })}>
                      <Icon />
                      <span>{l.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
              {sections.map((s) => {
                const open = route.section === s.id
                const Icon = iconFor(s.id)
                return (
                  <SidebarMenuItem key={s.id}>
                    <SidebarMenuButton isActive={open} aria-current={open && !s.subs.length ? 'page' : undefined} className="tcf-nav" onClick={() => nav({ section: s.id })}>
                      <Icon />
                      <span>
                        {s.label}
                        {s.subs.length > 0 && <span className="sr-only">, {s.subs.length} pages</span>}
                      </span>
                    </SidebarMenuButton>
                    {s.subs.length > 0 && !open && <SidebarMenuBadge aria-hidden className="font-normal">{s.subs.length}</SidebarMenuBadge>}
                    {s.subs.length > 0 && open && (
                      <SidebarMenuSub className="tcf-subnav">
                        {s.subs.map((sub) => (
                          <SidebarMenuSubItem key={sub.id}>
                            <SidebarMenuSubButton asChild isActive={route.sub === sub.id}>
                              <button type="button" aria-current={route.sub === sub.id ? 'page' : undefined} className="w-full" onClick={() => nav({ section: s.id, sub: sub.id })}>{sub.label}</button>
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
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}

// Headings of the open page, with the one you are reading marked
function OnThisPage({ pageKey }: { pageKey: string }) {
  const [items, setItems] = useState<{ id: string; text: string; sub: boolean }[]>([])
  const [active, setActive] = useState('')
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-page] :is(h2, h3)[id]')].filter((el) => !el.closest('[data-slot=accordion]'))
    const text = (el: HTMLElement) => [...el.childNodes].filter((n) => !(n instanceof HTMLElement && n.matches('.tcf-chip, .tcf-tag'))).map((n) => n.textContent).join('').trim()
    setItems(els.map((el) => ({ id: el.id, text: text(el), sub: el.tagName === 'H3' })))
    const on = () => setActive(els.findLast((el) => el.getBoundingClientRect().top < 140)?.id ?? els[0]?.id ?? '')
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [pageKey])
  if (items.length < 3) return null
  const [section, sub] = pageKey.split('/')
  return (
    <nav aria-label="On this page" className="sticky top-20 hidden max-h-toc self-start overflow-y-auto pb-6 text-caption xl:block">
      <p className="mb-2 font-medium text-muted-foreground">On this page</p>
      {items.map((it) => (
        <a
          key={it.id}
          href={href({ section, sub: sub || undefined, anchor: it.id })}
          aria-current={active === it.id ? 'location' : undefined}
          className="tcf-toc"
          data-sub={it.sub || undefined}
        >
          {it.text}
        </a>
      ))}
    </nav>
  )
}

function PrevNext({ route }: { route: Route }) {
  const i = pageIndex(route)
  if (i < 0) return null
  const link = (p: (typeof pages)[number] | undefined, dir: 'prev' | 'next') =>
    p ? (
      <a href={href(p)} data-dir={dir} className={`tcf-pager ${dir === 'next' ? 'text-right' : ''}`}>
        <span className={`flex items-center gap-2 text-xs ${dir === 'next' ? 'justify-end' : 'text-muted-foreground'}`}>
          {dir === 'prev' && <ArrowLeftIcon className="size-4" />}
          {dir === 'prev' ? 'Previous' : 'Next'}
          {dir === 'next' && <ArrowRightIcon className="size-4" />}
        </span>
        <span className="font-medium">{p.label}</span>
      </a>
    ) : <span />
  return (
    <nav aria-label="Previous and next page" className="mt-16 grid grid-cols-2 gap-3 border-t pt-6">
      {link(pages[i - 1], 'prev')}
      {link(pages[i + 1], 'next')}
    </nav>
  )
}

export default function App() {
  const route = useRoute()
  const [searchOpen, setSearchOpen] = useState(false)
  const local = LOCAL.find((l) => l.id === route.section)
  const section = sections.find((s) => s.id === route.section)
  const sub = section?.subs.find((s) => s.id === route.sub)
  const Page = sub?.Page ?? section?.Page
  const title = local?.label ?? sub?.label ?? section?.label
  const pageKey = `${route.section}/${route.sub ?? ''}`

  return (
    <SidebarProvider>
      <AppSidebar route={route} />
      <SidebarInset className="min-w-0 bg-transparent">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-glass px-4 backdrop-blur-glass">
          <SidebarTrigger className="-ml-1 max-md:size-9" />
          <Separator orientation="vertical" className="mr-1 data-vertical:h-4" />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            <span className={sub ? 'truncate text-foreground/80' : 'truncate font-medium'}>{local?.label ?? section?.label}</span>
            {sub && <><span className="text-muted-foreground/60">/</span><span className="truncate font-medium">{sub.label}</span></>}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="hidden w-48 justify-start gap-2 bg-transparent font-normal text-muted-foreground shadow-none md:inline-flex dark:bg-transparent"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon />
              Search
              <Kbd className="ml-auto">{MOD_K}</Kbd>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
              <SearchIcon />
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-content gap-16 px-5 pt-12 pb-24 sm:px-8 sm:pt-16 xl:grid-cols-page">
          <main className="min-w-0 max-w-measure" data-page key={pageKey}>
            <h1 className="tcf-title">{title}</h1>
            {local && Local ? (
              <Suspense fallback={<p className="text-muted-foreground">Loading your plan…</p>}>
                <Local view={local.id} />
              </Suspense>
            ) : Page ? (
              <div className="prose-tcf">
                <Page components={mdxComponents} />
              </div>
            ) : null}
            <PrevNext route={route} />
          </main>
          <OnThisPage pageKey={pageKey} />
        </div>
      </SidebarInset>
      <Search open={searchOpen} setOpen={setSearchOpen} route={route} />
    </SidebarProvider>
  )
}
