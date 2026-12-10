// Brand colors for places Tailwind classes can't reach (inline styles, data
// objects, SVG built in JS). Each token is a CSS variable holding RGB channels
// (see src/index.css), so the value follows the active site's theme.

export type BrandToken =
  | 'cc-navy' | 'cc-sky' | 'cc-sky-ink' | 'cc-sky-bright' | 'cc-orange' | 'cc-orange-bright'
  | 'cc-sage' | 'cc-sage-ink' | 'cc-clay' | 'cc-sand' | 'cc-slate'
  | 'cc-warm' | 'cc-dark' | 'cc-night' | 'cc-stone'

export function brand(token: BrandToken, alpha?: number): string {
  return alpha === undefined ? `rgb(var(--${token}))` : `rgb(var(--${token}) / ${alpha})`
}
