import { createContext, createElement, useContext, type ReactNode } from 'react'
import { SITES, type SiteConfig, type SiteId } from './sites'

// Which public site this page load is: VITE_SITE (dev override), else the
// hostname, else Colorado. Resolved once at module load; the host can't change
// without a navigation.
function resolveSiteId(): SiteId {
  const override = import.meta.env.VITE_SITE as string | undefined
  if (override === 'co' || override === 'ca') return override
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase()
    const match = (Object.values(SITES) as SiteConfig[]).find((s) => s.hosts.includes(host))
    if (match) return match.id
  }
  return 'co'
}

export const CURRENT_SITE: SiteConfig = SITES[resolveSiteId()]

const SiteContext = createContext<SiteConfig>(CURRENT_SITE)

export function SiteProvider({ site = CURRENT_SITE, children }: { site?: SiteConfig; children: ReactNode }) {
  return createElement(SiteContext.Provider, { value: site }, children)
}

export function useSite(): SiteConfig {
  return useContext(SiteContext)
}

// "<page> · <site name>" for document titles.
export function pageTitle(page: string, site: SiteConfig = CURRENT_SITE): string {
  return `${page} · ${site.name}`
}
