// Vercel Routing Middleware: picks the public site by request host.
//
// One deployment serves both confluenceco.org and confluence-ca.org (Confluence
// California is a program of Confluence Colorado, so the admin, crons and APIs
// are shared). For the California host this rewrites page requests to the
// California copies that scripts/prerender-og.mjs writes under /_sites/ca, so
// link previews, the canonical and the analytics domain match the host. The
// React app itself picks the site from window.location (src/site/useSite.ts).
//
// Colorado requests pass straight through: keep this file small, because an
// error here takes down both sites.

import { next, rewrite } from '@vercel/functions/middleware'
import SITES from './src/site/sites.json' with { type: 'json' }

const CA_HOSTS = new Set(SITES.ca.hosts)
const ADMIN_ORIGIN = SITES.co.canonicalOrigin

// Admin and sign-in are Colorado-only.
const isAdminPath = (path: string) =>
  path === '/login' || path.startsWith('/login/') || path === '/admin' || path.startsWith('/admin/')

// Real files (images, favicons, robots.txt…) are served from the dist root for
// both sites.
const isFilePath = (path: string) => /\.[a-z0-9]+$/i.test(path.slice(path.lastIndexOf('/') + 1))

function isCaliforniaRequest(request: Request, host: string): boolean {
  if (CA_HOSTS.has(host)) return true
  // Preview deployments only: `x-confluence-site: ca` lets us check California
  // routing on a *.vercel.app URL before the domain is attached.
  return host.endsWith('.vercel.app') && request.headers.get('x-confluence-site') === 'ca'
}

export const config = {
  // Vercel's recommended runtime for Routing Middleware (edge is deprecated).
  runtime: 'nodejs',
  // Never run on built assets or serverless functions.
  matcher: ['/((?!api/|assets/).*)'],
}

export default function middleware(request: Request): Response {
  const url = new URL(request.url)
  const host = url.hostname.toLowerCase()
  if (!isCaliforniaRequest(request, host)) return next()

  const { pathname, search } = url
  if (isAdminPath(pathname)) {
    return Response.redirect(ADMIN_ORIGIN + pathname + search, 308)
  }
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/_sites/') ||
    isFilePath(pathname)
  ) {
    return next()
  }
  return rewrite(new URL(`/_sites/ca${pathname}${search}`, url))
}
