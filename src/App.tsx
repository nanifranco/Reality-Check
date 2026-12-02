import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { DemoProvider } from './context/DemoContext'
import { DemoPage } from './pages/DemoPage'
import { HomePage } from './pages/HomePage'
import { HowItWorksPage } from './pages/HowItWorksPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <DemoProvider>
        <ScrollToTop />
        <div className="flex min-h-dvh flex-col">
          {/* A button (not an #anchor) so it does not interfere with the hash router. */}
          <button
            type="button"
            onClick={() => document.getElementById('main')?.focus()}
            className="btn-primary sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
          >
            Skip to content
          </button>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <SiteFooter />
        </div>
      </DemoProvider>
    </HashRouter>
  )
}
