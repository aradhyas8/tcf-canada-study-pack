import { createContext, useContext, useState, type ReactNode } from 'react'

// same storage key as the standalone HTML page
const KEY = 'tcf-checks'
type Ticks = Record<string, boolean>
const Ctx = createContext<{ ticks: Ticks; toggle: (k: string, v: boolean) => void }>({ ticks: {}, toggle: () => {} })

function load(): Ticks {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function ChecksProvider({ children }: { children: ReactNode }) {
  const [ticks, setTicks] = useState(load)
  const toggle = (k: string, v: boolean) =>
    setTicks((t) => {
      const next = { ...t, [k]: v }
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* private mode: keep in memory */
      }
      return next
    })
  return <Ctx.Provider value={{ ticks, toggle }}>{children}</Ctx.Provider>
}

export const useChecks = () => useContext(Ctx)
