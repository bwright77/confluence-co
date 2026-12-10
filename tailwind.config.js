/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand tokens resolve to CSS variables (RGB channels) defined per site in
        // src/index.css, so one build can theme Colorado and California. The
        // `<alpha-value>` slot keeps opacity modifiers (bg-cc-orange/10) working.
        // Hex values are in index.css.
        // Primary brand colors — from the Confluence Colorado logo
        'cc-navy':  'rgb(var(--cc-navy) / <alpha-value>)', // Deep Teal — nav, footer, headings
        'cc-sky':   'rgb(var(--cc-sky) / <alpha-value>)', // River Blue — large display/decorative + brand accents
        'cc-orange':'rgb(var(--cc-orange) / <alpha-value>)', // Burnt Copper — donate button, highlights
        'cc-orange-bright':'rgb(var(--cc-orange-bright) / <alpha-value>)', // CTA-color text on dark sections
        // Accessible River Blue shades for small text (cc-sky is too mid-tone to meet
        // AA at body sizes against either white or navy).
        'cc-sky-ink':    'rgb(var(--cc-sky-ink) / <alpha-value>)', // sky text on light backgrounds (AA ≥ 4.5:1)
        'cc-sky-bright': 'rgb(var(--cc-sky-bright) / <alpha-value>)', // sky text on navy/dark backgrounds (AA ≥ 4.5:1)
        // Complementary palette — Colorado landscape
        'cc-sage':  'rgb(var(--cc-sage) / <alpha-value>)', // Sage — nature/growth accents (large/decorative)
        'cc-sage-ink': 'rgb(var(--cc-sage-ink) / <alpha-value>)', // sage text on light backgrounds (AA ≥ 4.5:1)
        'cc-clay':  'rgb(var(--cc-clay) / <alpha-value>)', // Clay — earthy brown (Public Health/urban-ag area); AA both ways on light
        'cc-sand':  'rgb(var(--cc-sand) / <alpha-value>)', // Sandstone — card backgrounds, warm neutral
        'cc-slate': 'rgb(var(--cc-slate) / <alpha-value>)', // Slate — dark sections, footer
        'cc-warm':  'rgb(var(--cc-warm) / <alpha-value>)', // Warm Gray — alternate section backgrounds
        'cc-dark':  'rgb(var(--cc-dark) / <alpha-value>)', // Dark — high-contrast text
        'cc-night': 'rgb(var(--cc-night) / <alpha-value>)', // Dark section backgrounds
        'cc-stone': 'rgb(var(--cc-stone) / <alpha-value>)', // Mid Gray — secondary text, captions (AA on white/warm/sand)

        // OMP admin aliases — Wright Adventures' token names pointed at the
        // matching Confluence brand values, so admin components ported from WA
        // render in-brand without edits (ADR-009 §"Brand tokens are nearly free").
        // The -50 tints are light backgrounds those components assume.
        'navy':     '#004667', // = cc-navy
        'river':    '#009dd6', // = cc-sky
        'river-50': '#e8f6fc', // light river tint (admin panel backgrounds)
        'earth':    '#b44b00', // = cc-orange
        'trail':    '#6B8F71', // → cc-sage (WA trail #4A7C59 maps here)
        'trail-50': '#eef3ef', // light trail tint
      },
      fontFamily: {
        display: ['Jost', 'sans-serif'],
        body:    ['Jost', 'sans-serif'],
        accent:  ['Merriweather', 'Georgia', 'serif'],
      },
      letterSpacing: {
        display: '0.08em',
        poster:  '0.15em',
      },
      backgroundImage: {
        'dawn-sky': 'linear-gradient(to bottom, #0D2137 0%, #1B3A52 30%, #7A5C4A 65%, #C4754A 85%, #E8A870 100%)',
        'dusk-sky': 'linear-gradient(to bottom, #0D2137 0%, #1B2E4A 40%, #4A2E5C 70%, #8A4A3A 90%, #C47050 100%)',
        // Admin dark chrome — a clean deep forest green (same hue top-to-bottom,
        // so it reads grounded/conservation, not muddy). Earth warmth comes from
        // the accents (clay avatars, orange action). Shared by the login, the
        // admin sidebar, and the auth loaders.
        'admin-chrome': 'linear-gradient(175deg, #24402e 0%, #1a2f22 100%)',
      },
    },
  },
  plugins: [],
}
