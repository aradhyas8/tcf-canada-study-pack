import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'next-themes'
import '@fontsource-variable/geist-mono'
import './index.css'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ChecksProvider } from './checks'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <ChecksProvider>
          <App />
        </ChecksProvider>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
)
