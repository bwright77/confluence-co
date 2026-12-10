import { request as httpRequest } from 'node:http'
import { test, expect, type TestInfo } from '@playwright/test'
import { checkoutReturnUrls } from '../api/_guard'

/*
 * Host-specific behaviour, run in both projects (see playwright.config.ts):
 * `colorado` at localhost, `california` at www.confluence-ca.org. Both hit
 * scripts/e2e-server.mjs, which runs the real middleware.ts over dist/.
 */

const CA_HOST = 'www.confluence-ca.org'
const PORT = 4173
const LEGAL = 'Confluence California is a program of Confluence Colorado, a 501(c)(3) nonprofit (EIN 88-1757678).'

const isCA = (info: TestInfo) => info.project.name === 'california'
const hostFor = (info: TestInfo) => (isCA(info) ? CA_HOST : 'localhost')

// The raw response for a path as a given host sees it: no JS, no redirects
// followed. This is what link-preview crawlers and the middleware see.
function rawGet(path: string, host: string): Promise<{ status: number; location?: string; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ host: '127.0.0.1', port: PORT, path, headers: { host } }, (res) => {
      let body = ''
      res.setEncoding('utf8')
      res.on('data', (chunk) => (body += chunk))
      res.on('end', () => resolve({ status: res.statusCode ?? 0, location: res.headers.location, body }))
    })
    req.on('error', reject)
    req.end()
  })
}

function meta(html: string, key: string): string | undefined {
  const re = new RegExp(`<meta (?:property|name)="${key.replace(/[:]/g, '\\$&')}" content="([^"]*)"`)
  return html.match(re)?.[1]
}
const canonical = (html: string) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
const plausible = (html: string) => html.match(/data-domain="([^"]*)"/)?.[1]

test('site attribute, lockup and footer match the host', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-site', isCA(info) ? 'ca' : 'co')

  const lockup = page.locator('header').getByText(isCA(info) ? 'California' : 'Colorado', { exact: true })
  await expect(lockup.first()).toBeVisible()

  const footer = page.getByRole('contentinfo', { name: 'Site footer' })
  if (isCA(info)) {
    await expect(footer).not.toContainText('Denver')
    await expect(footer).not.toContainText('815-7613')
    await expect(footer).toContainText(LEGAL)
    await expect(footer).toContainText('matt@confluence-ca.org')
  } else {
    await expect(footer).toContainText('3000 Lawrence Street')
    await expect(footer).toContainText('EIN 88-1757678 · 501(c)(3) nonprofit')
    await expect(footer).not.toContainText('Confluence California')
  }
})

test('admin and sign-in are Colorado-only', async ({}, info) => {
  const host = hostFor(info)
  for (const path of ['/admin', '/admin/tasks?view=mine', '/login']) {
    const res = await rawGet(path, host)
    if (isCA(info)) {
      expect(res.status, path).toBe(308)
      expect(res.location, path).toBe(`https://www.confluenceco.org${path}`)
    } else {
      expect(res.status, path).toBe(200)
    }
  }
})

test('link-preview tags match the host', async ({}, info) => {
  const host = hostFor(info)
  const home = (await rawGet('/', host)).body
  const project = (await rawGet('/projects/lgcp', host)).body

  // Both sites report to the one Plausible site; the dashboard splits by hostname.
  expect(plausible(home)).toBe('confluenceco.org')

  if (isCA(info)) {
    expect(meta(home, 'og:site_name')).toBe('Confluence California')
    expect(meta(home, 'og:url')).toBe('https://www.confluence-ca.org/')
    expect(meta(home, 'og:image')).toBe('https://www.confluence-ca.org/og-image-ca.png')
    expect(meta(home, 'twitter:image')).toBe('https://www.confluence-ca.org/og-image-ca.png')
    expect(canonical(home)).toBe('https://www.confluence-ca.org/')
    // Colorado projects aren't on California: the card falls back to California's
    // own, never a Colorado project's.
    expect(meta(project, 'og:site_name')).toBe('Confluence California')
    expect(meta(project, 'og:url')).toMatch(/^https:\/\/www\.confluence-ca\.org\//)
    expect(project).not.toContain('Lorraine Granado')
    expect((await rawGet('/og-image-ca.png', host)).status).toBe(200)
  } else {
    expect(meta(home, 'og:site_name')).toBe('Confluence Colorado')
    expect(meta(home, 'og:image')).toMatch(/\/og-image\.png$/)
    expect(home).not.toContain('confluence-ca.org')
    expect(meta(project, 'og:url')).toBe('https://www.confluenceco.org/projects/lgcp')
    expect(meta(project, 'og:title')).toContain('Lorraine Granado Community Park')
  }
})

test('donate returns the donor to the site they gave on', async ({}, info) => {
  const origin = isCA(info) ? `https://${CA_HOST}` : 'https://www.confluenceco.org'
  const fund = isCA(info) ? 'confluence-california' : null
  const { site, successUrl, cancelUrl } = checkoutReturnUrls(origin, fund)
  if (isCA(info)) {
    expect(site).toBe('ca')
    expect(new URL(successUrl.replace('{CHECKOUT_SESSION_ID}', 'x')).host).toBe(CA_HOST)
    expect(cancelUrl).toBe(`https://${CA_HOST}/donate/confluence-california`)
  } else {
    expect(successUrl).toBe('https://confluenceco.org/donate/thank-you?session_id={CHECKOUT_SESSION_ID}')
    expect(cancelUrl).toBe('https://confluenceco.org/donate')
  }
  // Never the request's own Origin unless it's exactly allowlisted.
  for (const untrusted of [`https://${CA_HOST}.evil.com`, 'https://confluence-co-x.vercel.app', undefined]) {
    expect(new URL(checkoutReturnUrls(untrusted, null).successUrl.split('?')[0]).host).toBe('confluenceco.org')
  }
})

test('California donate gives to the California fund and names the legal recipient', async ({ page }, info) => {
  test.skip(!isCA(info), 'California only')
  const posted: Record<string, unknown>[] = []
  await page.route('**/api/create-checkout-session', async (route) => {
    posted.push(JSON.parse(route.request().postData() ?? '{}'))
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ url: '/donate/thank-you?session_id=cs_test_stub' }),
    })
  })
  await page.route('**/api/checkout-session**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }),
  )

  await page.goto('/donate')
  await expect(page).toHaveTitle('Donate to Confluence California · Confluence California')
  await expect(page.getByText(LEGAL).first()).toBeVisible()
  await expect(page.getByText(/100% of my gift reaches Confluence California/i)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Matt Holmes' })).toHaveAttribute(
    'href',
    'mailto:matt@confluence-ca.org',
  )

  await page.getByRole('button', { name: /^Donate \$50$/ }).click()
  await page.waitForURL(/thank-you/)
  expect(posted).toHaveLength(1)
  expect(posted[0]).toMatchObject({ amount: 50, frequency: 'one-time', fund: 'confluence-california' })
  expect(posted[0].program).toBeUndefined()
  await expect(page.locator('main')).toContainText(LEGAL)
})

test('Colorado fund pages are not on California', async ({ page }, info) => {
  test.skip(!isCA(info), 'California only')
  await page.goto('/donate/kady-youth-sheep-camp')
  await expect(page.getByText(/retains discretion and control/i)).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(/Donate/)
})
