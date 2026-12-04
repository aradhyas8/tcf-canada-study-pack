import { lazy, Suspense, useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { ArrowLeftIcon, ArrowRightIcon, FileTextIcon, HashIcon, ListTreeIcon, MoonIcon, SearchIcon, SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton,
  SidebarMenuSubItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar'
import { mdxComponents } from './content/components'
import { buildHits } from './content/search'
import { sections, type Skill } from './content/sections'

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

const Dot = ({ skill }: { skill?: Skill }) =>
  skill ? <span data-skill={skill} className="size-2 shrink-0 rounded-full bg-(--skill)" /> : <span className="size-2 shrink-0" />

function AppSidebar({ route, onSearch }: { route: Route; onSearch: () => void }) {
  const { setOpenMobile } = useSidebar()
  const nav = (r: Route) => {
    setOpenMobile(false)
    go(r)
  }
  const groups = [...new Set(sections.map((s) => s.group))]
  return (
    <Sidebar>
      <SidebarHeader className="gap-3">
        <div className="flex items-center gap-2.5 px-2 pt-1">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-[0.6875rem] font-bold tracking-wide text-primary-foreground">B2</div>
          <div className="grid leading-tight">
            <span className="text-sm font-semibold">TCF Canada</span>
            <span className="text-xs text-muted-foreground">Study pack</span>
          </div>
        </div>
        <Button variant="outline" className="h-9 justify-start gap-2 bg-background px-2.5 font-normal text-muted-foreground shadow-none" onClick={onSearch}>
          <SearchIcon />
          Search
          <Kbd className="ml-auto text-foreground/70">{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</Kbd>
        </Button>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g}>
            <SidebarGroupLabel>{g}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sections.filter((s) => s.group === g).map((s) => {
                  const open = route.section === s.id
                  return (
                    <SidebarMenuItem key={s.id} data-skill={s.skill}>
                      <SidebarMenuButton isActive={open} className="tcf-nav" onClick={() => nav({ section: s.id })}>
                        <Dot skill={s.skill} /> {s.label}
                      </SidebarMenuButton>
                      {s.subs.length > 0 && !open && <SidebarMenuBadge className="font-normal text-muted-foreground">{s.subs.length}</SidebarMenuBadge>}
                      {s.subs.length > 0 && open && (
                        <SidebarMenuSub className="tcf-subnav">
                          {s.subs.map((sub) => (
                            <SidebarMenuSubItem key={sub.id}>
                              <SidebarMenuSubButton asChild isActive={route.sub === sub.id}>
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
        ))}
        {Local && (
          <SidebarGroup className="mx-2 mt-auto mb-2 w-auto rounded-lg border border-dashed">
            <SidebarGroupLabel>Only on your computer</SidebarGroupLabel>
            <SidebarMenu>
              {LOCAL.map((l) => (
                <SidebarMenuItem key={l.id}>
                  <SidebarMenuButton isActive={route.section === l.id} className="tcf-nav" onClick={() => nav({ section: l.id })}>
                    <Dot /> {l.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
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
    <nav aria-label="On this page" className="sticky top-20 hidden max-h-[calc(100svh-6rem)] self-start overflow-y-auto pb-6 text-[0.8125rem] xl:block">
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
  const i = pages.findIndex((p) => p.section === route.section && p.sub === route.sub)
  if (i < 0) return null
  const link = (p: (typeof pages)[number] | undefined, dir: 'prev' | 'next') =>
    p ? (
      <a href={href(p)} className={`tcf-pager ${dir === 'next' ? 'text-right' : ''}`}>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground" style={{ justifyContent: dir === 'next' ? 'flex-end' : undefined }}>
          {dir === 'prev' && <ArrowLeftIcon className="size-3.5" />}
          {dir === 'prev' ? 'Previous' : 'Next'}
          {dir === 'next' && <ArrowRightIcon className="size-3.5" />}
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
  const skill = sub?.skill ?? section?.skill ?? 'ce'
  const title = local?.label ?? sub?.label ?? section?.label
  const pageKey = `${route.section}/${route.sub ?? ''}`

  return (
    <SidebarProvider>
      <AppSidebar route={route} onSearch={() => setSearchOpen(true)} />
      <SidebarInset className="min-w-0" data-skill={skill}>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            {section && <Dot skill={section.skill} />}
            <span className={sub ? 'truncate text-muted-foreground' : 'truncate font-medium'}>{local?.label ?? section?.label}</span>
            {sub && <><span className="text-muted-foreground/60">/</span><span className="truncate font-medium">{sub.label}</span></>}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
              <SearchIcon />
            </Button>
            <ThemeToggle />
          </div>
        </header>
        <div className="mx-auto grid w-full max-w-[66rem] gap-14 px-4 pt-10 pb-24 sm:px-8 xl:grid-cols-[minmax(0,1fr)_12.5rem]">
          <main className="min-w-0" data-page key={pageKey}>
            <h1 className="mb-8 text-[2rem] leading-tight font-bold tracking-[-0.035em] text-balance sm:text-[2.4rem]">{title}</h1>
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
      <Search open={searchOpen} setOpen={setSearchOpen} />
    </SidebarProvider>
  )
}
