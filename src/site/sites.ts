import coHero from '../assets/field_tested.jpg'
import caHero from '../assets/hero-ca-coast.jpg'
// Host, origin and meta facts shared with the build script
// (scripts/prerender-og.mjs) and the edge middleware (middleware.ts).
import SITE_META from './sites.json'
import { CA_FUND, CA_LEGAL_LINE, CA_PHOTO_OVERLAY } from '../lib/donate'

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
  plausibleDomain: string // both sites report to confluenceco.org; filter by hostname in Plausible
  ogImage: string
  favicon: string
  defaultFund?: string
  legalLine?: string      // shown on California pages (footer, donate)
  shareText: string       // post-donation share copy
  thankYouLine: string    // thank-you page line when the gift amount is unknown
  footerTagline: string
  addressLines: string[]  // footer + Get Involved; empty = no street address shown
  phone: { display: string; tel: string } | null
  helloLine: string       // Get Involved "Prefer to just say hello?" lead-in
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
    ...SITE_META.co,
    id: 'co',
    lockupWord: 'Colorado',
    contactEmail: 'shane@confluenceco.org',
    contactName: 'Shane',
    thankYouLine: 'Your generosity puts youth to work on the land and water across Denver.',
    // TODO(Shane): replace with the verbatim mission statement.
    footerTagline:
      "Building the next generation of environmental stewards by connecting Denver's youth to the land, water, and community they call home.",
    addressLines: ['3000 Lawrence Street', 'Denver, CO 80205'],
    phone: { display: '(303) 815-7613', tel: '+13038157613' },
    helloLine: 'Email or call Shane Wright, our Executive Director.',
    shareText:
      'I just supported Confluence Colorado — youth restoring rivers, growing food, and caring for parks across Denver.',
    home: {
      eyebrow: 'Denver, Colorado \u00a0·\u00a0 Est. 2022',
      subhead:
        "Connecting Denver's youth to land, water, and community through environmental stewardship and outdoor education.",
      title: SITE_META.co.homeTitle,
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
    ...SITE_META.ca,
    id: 'ca',
    lockupWord: 'California',
    // Hosts are in sites.json. Never confluenceca.org (no hyphen): a third party owns it.
    contactEmail: 'matt@confluence-ca.org',
    contactName: 'Matt',
    defaultFund: CA_FUND,
    legalLine: CA_LEGAL_LINE,
    thankYouLine: "Your generosity connects California's youth to land, water, and community.",
    // TODO(Matt): California's own tagline, address and phone. Until then, the
    // approved home subhead, and no address or phone rather than Colorado's.
    footerTagline:
      "Connecting California's youth to land, water, and community through environmental stewardship and outdoor education.",
    addressLines: [],
    phone: null,
    helloLine: 'Send us an email.',
    shareText:
      'I just supported Confluence California — connecting young people to land, water, and community.',
    home: {
      eyebrow: null,
      subhead:
        "Connecting California's youth to land, water, and community through environmental stewardship and outdoor education.",
      title: SITE_META.ca.homeTitle,
    },
    hero: {
      // Sunset over the coastal ridge and ocean. On mobile the photo is scaled
      // up from the bottom so the sun clears the text; on desktop it's
      // anchored at the bottom so the sun sits above the headline. One even,
      // warm overlay and no shaped scrims: radial/stacked gradients read as a
      // shadow blob on this photo, and a cool (teal/blue-black) wash turns the
      // blown-out sun gray. Values tuned at 1440×900 and 390×844.
      image: caHero,
      imgClass:
        'absolute inset-x-0 bottom-0 w-full h-[135%] md:inset-0 md:h-full object-cover object-[42%_100%] md:object-[50%_100%]',
      filter: 'saturate(0.95) contrast(1.05)',
      tint: CA_PHOTO_OVERLAY,
      overlays: [],
      headlineShadow: '0 1px 18px rgba(0,0,0,0.45)',
    },
  },
}
