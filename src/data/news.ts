import yaml from 'js-yaml'
import newsYaml from '../content/news.yaml?raw'
import type { SiteId } from '../site/sites'
import { CURRENT_SITE } from '../site/useSite'
import { onSite, sitesError } from '../site/content'

export interface NewsPostLink {
  label: string
  href: string
}

export interface NewsPost {
  id: string
  date: string
  title?: string
  body: string
  image?: string
  imageAlt?: string
  /** "cover" (default) crops to a 4:3/16:9 frame; "contain" shows the full image without cropping. */
  imageFit?: 'cover' | 'contain'
  link?: NewsPostLink
  tags?: string[]
  /** Which public sites show this post. Absent = ['co']. */
  sites?: SiteId[]
}

const parsed = yaml.load(newsYaml)
if (!Array.isArray(parsed)) {
  throw new Error('news.yaml must contain a YAML list at the top level')
}

for (const post of parsed as NewsPost[]) {
  const err = sitesError(post.sites)
  if (err) throw new Error(`[news.ts] news.yaml post "${post.id}": ${err}`)
}

// Scoped to the current site, newest first.
export const newsPosts: NewsPost[] = (parsed as NewsPost[])
  .filter((post) => onSite(post, CURRENT_SITE.id))
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
