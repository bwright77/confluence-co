import coHero from '../assets/field_tested.jpg'
import caHero from '../assets/hero-ca-coast.jpg'

// One build serves both public sites; the request host picks which (see
// useSite.ts). Everything behind the public pages (admin, donations, Stripe,
// the 501(c)(3) itself) is shared, because Confluence California is a program
// of Confluence Colorado, not a separate entity.

export type SiteId = 'co' | 'ca'

export interface HeroOverlay {
  className: string
  background: string
}

export interface SiteConfig {
  id: SiteId
  name: string            // 'Confluence Colorado' | 'Confluence California'
  lockupWord: string      // second line of the wordmark
  canonicalOrigin: string
  hosts: string[]         // apex + www
  contactEmail: string
  contactName: string     // greeting in prefilled contact emails
  plausibleDomain: string
  ogImage: string
  favicon: string
  defaultFund?: string
  legalLine?: string      // shown on California pages (footer, donate)
  shareText: string       // post-donation share copy
  home: { eyebrow: string | null; subhead: string; title: string }
  hero: {
    image: string
    imgClass: string
    filter: string
    tint: string | null
    // Layered in order over the photo, under the text.
    overlays: HeroOverlay[]
    headlineShadow?: string
  }
}

export const SITES: Record<SiteId, SiteConfig> = {
  co: {
    id: 'co',
    name: 'Confluence Colorado',
    lockupWord: 'Colorado',
    canonicalOrigin: 'https://www.confluenceco.org',
    hosts: ['confluenceco.org', 'www.confluenceco.org'],
    contactEmail: 'shane@confluenceco.org',
    contactName: 'Shane',
    plausibleDomain: 'confluenceco.org',
    ogImage: '/og-image.png',
    favicon: '/favicon.svg',
    shareText:
      'I just supported Confluence Colorado — youth restoring rivers, growing food, and caring for parks across Denver.',
    home: {
      eyebrow: 'Denver, Colorado \u00a0·\u00a0 Est. 2022',
      subhead:
        "Connecting Denver's youth to land, water, and community through environmental stewardship and outdoor education.",
      title: 'Confluence Colorado — The Confluence of People and Place',
    },
    hero: {
      // field_tested.jpg — youth in the field, walking toward camera. Slight
      // desaturation + a deep teal wash gives it a WPA poster quality.
      image: coHero,
      imgClass: 'absolute inset-0 w-full h-full object-cover object-center',
      filter: 'saturate(0.72) contrast(1.08)',
      tint: 'rgba(0, 44, 70, 0.32)',
      overlays: [
        // Upward gradient — strong dark band at bottom for text legibility
        {
          className: 'absolute inset-0',
          background:
            'linear-gradient(to top, rgba(0,20,35,0.96) 0%, rgba(0,20,35,0.80) 28%, rgba(0,20,35,0.40) 55%, rgba(0,20,35,0.10) 80%, transparent 100%)',
        },
        // Edge vignette — draws eye to center
        {
          className: 'absolute inset-0',
          background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,14,24,0.45) 100%)',
        },
      ],
    },
  },

  ca: {
    id: 'ca',
    name: 'Confluence California',
    lockupWord: 'California',
    canonicalOrigin: 'https://www.confluence-ca.org',
    // Never confluenceca.org (no hyphen): a third party owns it.
    hosts: ['confluence-ca.org', 'www.confluence-ca.org'],
    contactEmail: 'matt@confluence-ca.org',
    contactName: 'Matt',
    plausibleDomain: 'confluence-ca.org',
    ogImage: '/og-image-ca.png',
    favicon: '/favicon-ca.svg',
    defaultFund: 'confluence-california',
    legalLine:
      'Confluence California is a program of Confluence Colorado, a 501(c)(3) nonprofit (EIN 88-1757678).',
    shareText:
      'I just supported Confluence California — connecting young people to land, water, and community.',
    home: {
      eyebrow: null,
      subhead:
        "Connecting California's youth to land, water, and community through environmental stewardship and outdoor education.",
      title: 'Confluence California — The Confluence of People and Place',
    },
    hero: {
      // Sunset over the coastal ridge and ocean. On mobile the photo is scaled
      // up from the bottom so the sun clears the text; on desktop it's
      // anchored at the bottom so the sun sits above the headline. No color
      // tint: the Colorado teal wash turns the sunset gray. Values tuned at
      // 1440×900 and 390×844.
      image: caHero,
      imgClass:
        'absolute inset-x-0 bottom-0 w-full h-[135%] md:inset-0 md:h-full object-cover object-[42%_100%] md:object-[50%_100%]',
      filter: 'saturate(0.95) contrast(1.05)',
      tint: null,
      overlays: [
        // Bottom gradient (lighter than Colorado's)
        {
          className: 'absolute inset-0',
          background:
            'linear-gradient(to top, rgba(0,14,20,0.92) 0%, rgba(0,14,20,0.70) 22%, rgba(0,14,20,0.25) 42%, rgba(0,14,20,0) 62%)',
        },
        // Vignette (lighter)
        {
          className: 'absolute inset-0',
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,14,24,0.30) 100%)',
        },
        // Nav fade keeps the lockup readable over the bright sky. Mobile needs
        // more because the scaled-up photo puts the sun near the nav.
        {
          className: 'absolute inset-x-0 top-0 h-48 hidden md:block',
          background:
            'linear-gradient(to bottom, rgba(0,12,16,0.62) 0%, rgba(0,12,16,0.30) 55%, transparent 100%)',
        },
        {
          className: 'absolute inset-x-0 top-0 h-56 md:hidden',
          background:
            'linear-gradient(to bottom, rgba(0,12,16,0.90) 0%, rgba(0,12,16,0.78) 40%, rgba(0,12,16,0.30) 75%, transparent 100%)',
        },
        // Text scrims
        {
          className: 'absolute inset-0 hidden md:block',
          background:
            'radial-gradient(ellipse 46% 30% at 50% 61%, rgba(0,12,16,0.84) 0%, rgba(0,12,16,0.76) 55%, rgba(0,12,16,0.30) 85%, transparent 100%)',
        },
        {
          className: 'absolute inset-0 md:hidden',
          background:
            'linear-gradient(to top, rgba(0,12,16,0.94) 0%, rgba(0,12,16,0.86) 52%, rgba(0,12,16,0.55) 60%, rgba(0,12,16,0.15) 70%, transparent 78%)',
        },
      ],
      headlineShadow: '0 1px 18px rgba(0,0,0,0.45)',
    },
  },
}
