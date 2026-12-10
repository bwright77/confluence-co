import type { SiteId } from './sites'

// Content scoping. Programs and news posts carry an optional `sites` list
// (front matter / YAML). Untagged items are Colorado-only, so existing content
// never leaks onto California by default.
export const DEFAULT_CONTENT_SITES: readonly SiteId[] = ['co']

const SITE_IDS: readonly SiteId[] = ['co', 'ca']

/** Validates a raw `sites` value; returns an error message, or null if valid. */
export function sitesError(raw: unknown): string | null {
  if (raw === undefined) return null
  if (!Array.isArray(raw) || raw.length === 0) return 'sites must be a non-empty list (co, ca)'
  const bad = raw.filter((s) => !SITE_IDS.includes(s as SiteId))
  return bad.length ? `sites contains unknown site(s): ${bad.join(', ')}` : null
}

export function onSite(item: { sites?: readonly SiteId[] }, site: SiteId): boolean {
  return (item.sites ?? DEFAULT_CONTENT_SITES).includes(site)
}
