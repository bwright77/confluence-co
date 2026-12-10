import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { CURRENT_SITE, SiteProvider } from './site/useSite'

// Mark the active site before the first render so its theme variables apply
// from the first paint (no flash of the Colorado palette on California).
document.documentElement.dataset.site = CURRENT_SITE.id
if (CURRENT_SITE.id !== 'co') {
  document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', CURRENT_SITE.favicon)
}

// AuthProvider wraps the whole app so useAuth works on /login and /admin. It's
// intentionally light: supabase-js is dynamically imported on first use, so the
// marketing pages don't pay for it. (QueryClientProvider is deferred until the
// first data-fetching admin feature lands, to keep it out of the public bundle.)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SiteProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SiteProvider>
  </StrictMode>,
)
