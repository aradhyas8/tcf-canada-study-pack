// Search index: render every page once (off-screen, on first search) and collect its headings and topics.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { mdxComponents } from './components'
import { sections, type Page } from './sections'

export type Hit = { section: string; sub?: string; anchor?: string; text: string; kind: 'page' | 'heading' | 'topic' }

let cache: Hit[] | undefined

export function buildHits(): Hit[] {
  if (cache) return cache
  const hits: Hit[] = []
  const index = (section: string, page: Page['Page'], sub?: string) => {
    const html = renderToStaticMarkup(createElement(page, { components: mdxComponents }))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    doc.querySelectorAll<HTMLElement>('h2[id], h3[id], [data-topic]').forEach((el) => {
      const text = (el.dataset.topic ?? el.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (text) hits.push({ section, sub, anchor: el.id, text, kind: el.dataset.topic ? 'topic' : 'heading' })
    })
  }
  for (const s of sections) {
    if (s.Page) {
      hits.push({ section: s.id, text: s.label, kind: 'page' })
      index(s.id, s.Page)
    }
    for (const sub of s.subs) {
      hits.push({ section: s.id, sub: sub.id, text: sub.label, kind: 'page' })
      index(s.id, sub.Page, sub.id)
    }
  }
  return (cache = hits)
}
