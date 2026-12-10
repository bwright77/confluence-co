// Local stand-in for Vercel's routing, for the e2e suite only.
//
// `vite preview` serves dist/ for one host and knows nothing about
// middleware.ts, so it can't show California. This server runs the real
// middleware (TypeScript stripped by Vite's esbuild transform, nothing
// re-implemented) and then routes like vercel.json: real file → directory
// index.html → the California fallback → the app shell. The Playwright
// California project points Chromium's www.confluence-ca.org at this server.
//
// Not covered: vercel.json redirects and headers, and /api (the specs stub it).
//
// Usage: node scripts/e2e-server.mjs [port]   (serves ./dist, default 4173)

import { createServer } from 'node:http'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { transformWithEsbuild } from 'vite'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const DIST = join(ROOT, 'dist')
const PORT = Number(process.argv[2] ?? 4173)

// Strip types from middleware.ts and load it. The output lives under
// node_modules/.cache so its bare import (@vercel/functions/middleware)
// resolves from the project. Its sites.json import is replaced with the JSON
// itself: Vite's esbuild drops the `with { type: 'json' }` attribute Node needs.
async function loadMiddleware() {
  const source = await readFile(join(ROOT, 'middleware.ts'), 'utf8')
  const { code } = await transformWithEsbuild(source, 'middleware.ts', { format: 'esm', target: 'node20' })
  const sites = await readFile(join(ROOT, 'src/site/sites.json'), 'utf8')
  const patched = code.replace(
    /import (\w+) from (["'])\.\/src\/site\/sites\.json\2[^;\n]*;?/,
    (_, name) => `const ${name} = ${sites.trim()};`,
  )
  if (patched === code) throw new Error('e2e-server: middleware no longer imports ./src/site/sites.json')
  const dir = join(ROOT, 'node_modules/.cache/confluence-e2e')
  await mkdir(dir, { recursive: true })
  const file = join(dir, 'middleware.mjs')
  await writeFile(file, patched)
  return import(`${pathToFileURL(file).href}?t=${Date.now()}`)
}

const { default: middleware, config } = await loadMiddleware()
const matcher = new RegExp(`^${config.matcher[0]}$`)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

// vercel.json order: filesystem first, then rewrites.
async function resolveFile(pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '')
  const direct = join(DIST, safe)
  if (!direct.startsWith(DIST)) return null
  if (await isFile(direct)) return direct
  if (await isFile(join(direct, 'index.html'))) return join(direct, 'index.html')
  if (pathname.startsWith('/_sites/ca/')) return join(DIST, '_sites/ca/index.html')
  return join(DIST, 'index.html')
}

const server = createServer(async (req, res) => {
  try {
    const host = (req.headers.host ?? 'localhost').split(':')[0]
    const url = new URL(req.url ?? '/', `http://${host}`)
    let pathname = url.pathname

    if (matcher.test(pathname)) {
      const out = middleware(new Request(url, { headers: req.headers }))
      const location = out.headers.get('location')
      if (out.status >= 300 && out.status < 400 && location) {
        res.writeHead(out.status, { location })
        return res.end()
      }
      const rewrite = out.headers.get('x-middleware-rewrite')
      if (rewrite) pathname = new URL(rewrite, url).pathname
    }

    const file = await resolveFile(pathname)
    if (!file) {
      res.writeHead(404)
      return res.end()
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(await readFile(file))
  } catch (err) {
    console.error('[e2e-server]', err)
    res.writeHead(500)
    res.end()
  }
})

server.listen(PORT, () => console.log(`e2e-server: dist on http://localhost:${PORT}`))
