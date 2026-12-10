// Post-build step: bake per-route <title> + Open Graph / Twitter meta into
// static HTML files so link-preview scrapers (Facebook, iMessage, Slack, etc.),
// which don't run JS, get page-specific cards instead of the site-wide default.
//
// It clones dist/index.html into dist/<route>/index.html with the meta swapped.
// Vercel serves those static files ahead of the SPA rewrite, and React still
// boots and takes over on the client for real visitors.
//
// It also writes a California copy of every public route under
// dist/_sites/ca/ (plus dist/_sites/ca/index.html for the home page and SPA
// fallback). middleware.ts rewrites California-host requests there, so link
// previews, the canonical and the Plausible domain match the host. Colorado's
// output at the dist root is unchanged.
//
// Runs after `vite build` (see package.json "build").

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import yaml from 'js-yaml'

const DIST = 'dist'
const SITES = JSON.parse(readFileSync('src/site/sites.json', 'utf8'))

const template = readFileSync(join(DIST, 'index.html'), 'utf8')

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function absoluteImage(site, url) {
  if (!url) return site.canonicalOrigin + site.ogImage
  if (/^https?:\/\//.test(url)) return url
  return site.canonicalOrigin + (url.startsWith('/') ? '' : '/') + url
}

// Replace the content="" of a <meta name|property="key" ...> tag. Anchored on
// the closing quote after the key so e.g. og:image never matches og:image:width.
function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(html)) {
    throw new Error(`prerender-og: no <meta ${attr}="${key}"> tag found in index.html`)
  }
  return html.replace(re, `$1${escapeHtml(value)}$2`)
}

function removeMeta(html, key) {
  return html.replace(new RegExp(`\\s*<meta property="${key}" content="[^"]*"\\s*/>`), '')
}

function render(base, site, { path, title, description, image, type = 'website', imageAlt }) {
  const url = site.canonicalOrigin + path
  const img = absoluteImage(site, image)
  const alt = imageAlt ?? title

  let html = base
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
  html = setMeta(html, 'name', 'description', description)
  html = setMeta(html, 'property', 'og:title', title)
  html = setMeta(html, 'property', 'og:description', description)
  html = setMeta(html, 'property', 'og:type', type)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:image', img)
  html = setMeta(html, 'property', 'og:image:alt', alt)
  html = setMeta(html, 'name', 'twitter:title', title)
  html = setMeta(html, 'name', 'twitter:description', description)
  html = setMeta(html, 'name', 'twitter:image', img)
  html = setMeta(html, 'name', 'twitter:image:alt', alt)

  // The width/height/type hints describe the default og-image only; drop them
  // for custom images whose dimensions we don't know (scrapers re-fetch anyway).
  if (img !== site.canonicalOrigin + site.ogImage) {
    html = removeMeta(html, 'og:image:width')
    html = removeMeta(html, 'og:image:height')
    html = removeMeta(html, 'og:image:type')
  }
  return html
}

// Swap the site-wide (not per-route) tags in index.html for another site:
// og:site_name, the favicon, Plausible's data-domain, and a canonical link.
// Colorado never goes through this, so its HTML stays exactly as Vite built it.
function siteTemplate(site) {
  const swap = (html, re, replacement, what) => {
    if (!re.test(html)) throw new Error(`prerender-og: no ${what} found in index.html`)
    return html.replace(re, replacement)
  }
  let html = template
  html = setMeta(html, 'property', 'og:site_name', site.name)
  html = swap(html, /(<link rel="icon" type="image\/svg\+xml" href=")[^"]*(")/, `$1${site.favicon}$2`, 'favicon link')
  html = swap(html, /(data-domain=")[^"]*(")/, `$1${site.plausibleDomain}$2`, 'Plausible data-domain')
  html = swap(html, /(\s*)<title>/, `$1<link rel="canonical" href="${site.canonicalOrigin}/" />$1<title>`, '<title>')
  return html
}

function setCanonical(html, url) {
  return html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
}

function writeRoute(root, path, html) {
  const dir = join(root, path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

// Colorado copy is the original; California copy stays generic until there's
// California program content (handoff: placeholders, no Denver references).
const COPY = {
  co: {
    about: {
      title: 'About · Confluence Colorado',
      description:
        'Confluence Colorado is a Denver 501(c)(3) connecting youth to land, water, and community through environmental stewardship, watershed restoration, and outdoor education.',
    },
    team: {
      title: 'Our team · Confluence Colorado',
      description:
        'Meet the staff and board behind Confluence Colorado — the people connecting Denver youth to land, water, and community.',
    },
    projects: {
      title: 'Projects · Confluence Colorado',
      description:
        "Explore Confluence Colorado's projects — youth-led watershed restoration, outdoor education, and community stewardship across Denver and the South Platte.",
    },
    impact: {
      title: 'Impact · Confluence Colorado',
      description:
        'How Confluence Colorado connects Denver youth to land, water, and community — the reach and results of our programs.',
    },
    getInvolved: {
      title: 'Get involved · Confluence Colorado',
      description:
        'Volunteer, partner, or bring your school to Confluence Colorado — ways to join youth-led environmental stewardship in Denver.',
    },
    donate: {
      title: 'Donate · Confluence Colorado',
      description:
        "Support Confluence Colorado's youth environmental programs. Your gift fuels watershed restoration, outdoor education, and community stewardship in Denver.",
    },
    news: {
      title: 'News · Confluence Colorado',
      description:
        'Short updates from the river, the field, and the work at Confluence Colorado — newest first.',
    },
    privacy: {
      title: 'Privacy Policy · Confluence Colorado',
      description: 'How Confluence Colorado handles your information.',
    },
  },
  ca: {
    home: {
      description:
        "Connecting California's youth to land, water, and community through environmental stewardship and outdoor education.",
    },
    about: {
      title: 'About · Confluence California',
      description:
        "Confluence California, a program of Confluence Colorado, connects California's youth to land, water, and community through environmental stewardship and outdoor education.",
    },
    team: {
      title: 'Our team · Confluence California',
      description: 'Meet the people behind Confluence California and Confluence Colorado.',
    },
    projects: {
      title: 'Projects · Confluence California',
      description:
        "Confluence California's projects — youth-led environmental stewardship and outdoor education across California.",
    },
    impact: {
      title: 'Impact · Confluence California',
      description:
        "How Confluence connects young people to land, water, and community — the goals behind our work.",
    },
    getInvolved: {
      title: 'Get involved · Confluence California',
      description:
        'Volunteer, partner, or fund the work — ways to join youth-led environmental stewardship with Confluence California.',
    },
    donate: {
      title: 'Donate · Confluence California',
      description:
        "Support Confluence California's youth environmental programs. Confluence California is a program of Confluence Colorado, a 501(c)(3) nonprofit.",
    },
    news: {
      title: 'News · Confluence California',
      description: 'Short updates from the work at Confluence California — newest first.',
    },
    privacy: {
      title: 'Privacy Policy · Confluence California',
      description: 'How Confluence California handles your information.',
    },
  },
}

// Same default as src/site/content.ts: untagged content is Colorado-only.
const onSite = (data, siteId) => (data.sites ?? ['co']).includes(siteId)

const programsDir = 'src/content/programs'
const programFrontmatter = readdirSync(programsDir)
  .filter((file) => file.endsWith('.md'))
  .map((file) => /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(programsDir, file), 'utf8')))
  .filter(Boolean)
  .map((match) => yaml.load(match[1]) ?? {})
const areas = yaml.load(readFileSync('src/content/areas.yaml', 'utf8')) ?? []

function routesFor(site) {
  const copy = COPY[site.id]
  const routes = []

  // Projects — /projects/<slug>, from the program markdown frontmatter.
  for (const data of programFrontmatter) {
    if (!onSite(data, site.id)) continue
    routes.push({
      path: `/projects/${data.slug}`,
      title: data.seo?.title ?? `${data.title} · ${site.name}`,
      description: data.seo?.description ?? `${data.title} — ${data.tagline}`,
      image: data.heroImage,
      imageAlt: data.heroImageAlt,
      type: 'article',
    })
  }

  // Program areas — /program-areas/<slug>, from areas.yaml (shared by both sites).
  for (const area of areas) {
    routes.push({
      path: `/program-areas/${area.slug}`,
      title: `${area.name} · ${site.name}`,
      description: area.description,
    })
  }

  // Main static routes.
  routes.push(
    { path: '/about', ...copy.about },
    { path: '/about/team', ...copy.team },
    { path: '/projects', ...copy.projects },
    { path: '/impact', ...copy.impact },
    { path: '/get-involved', ...copy.getInvolved },
    { path: '/donate', ...copy.donate },
    { path: '/news', ...copy.news },
    { path: '/privacy', ...copy.privacy }
  )
  return routes
}

// The /admin platform and /login are auth-gated, have no OG identity, and would
// hit Supabase at runtime — they must never be prerendered. This list is an
// allowlist so they're already excluded, but guard defensively in case a route
// is ever added to the enumerator above.
const isPrivate = (p) => p === '/login' || p === '/admin' || p.startsWith('/admin/')

// Colorado: dist/<route>/index.html, from Vite's index.html untouched.
const coRoutes = routesFor(SITES.co).filter((route) => !isPrivate(route.path))
for (const route of coRoutes) {
  writeRoute(DIST, route.path, render(template, SITES.co, route))
}

// California: dist/_sites/ca/…, including the home page (also the SPA
// fallback for California paths with no prerendered file; see vercel.json).
const ca = SITES.ca
const caBase = siteTemplate(ca)
const CA_ROOT = join(DIST, '_sites', 'ca')
const caHome = {
  path: '/',
  title: ca.homeTitle,
  description: COPY.ca.home.description,
  imageAlt: 'Confluence California logo — the confluence of people and place',
}
writeRoute(CA_ROOT, '/', render(caBase, ca, caHome))
const caRoutes = routesFor(ca).filter((route) => !isPrivate(route.path))
for (const route of caRoutes) {
  writeRoute(CA_ROOT, route.path, setCanonical(render(caBase, ca, route), ca.canonicalOrigin + route.path))
}

console.log(
  `prerender-og: wrote ${coRoutes.length} Colorado and ${caRoutes.length + 1} California route HTML files`
)
