import { test, expect } from '@playwright/test'

/*
 * The bug mark's river must never match the background it sits on: the dark
 * variant (nav, mobile menu) paints it white. This guards the CSS that
 * supplies --mark-river, which Tailwind once purged without any visible
 * build error.
 */
test('nav logo river is white on the dark nav', async ({ page }) => {
  await page.goto('/')
  const river = page.locator('header svg.cc-mark--dark path').first()
  await expect(river).toHaveCSS('fill', 'rgb(255, 255, 255)')
})

test('footer logo river is the primary color on the light footer', async ({ page }, info) => {
  await page.goto('/')
  const river = page.locator('footer svg.cc-mark').last().locator('path').first()
  // cc-navy: Deep Teal on Colorado, Cypress on California.
  const navy = info.project.name === 'california' ? 'rgb(14, 74, 71)' : 'rgb(0, 70, 103)'
  await expect(river).toHaveCSS('fill', navy)
})
