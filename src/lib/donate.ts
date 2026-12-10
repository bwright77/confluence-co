// Shared donate constants + fee math.
//
// Imported by BOTH the React app (src/pages/Donate.tsx) and the Vercel
// serverless function (api/create-checkout-session.ts). Keep this file free of
// any Vite-only APIs (import.meta.glob, ?raw imports, etc.) so it bundles
// cleanly in the Node serverless runtime.

export type Frequency = 'one-time' | 'monthly'

export const FREQUENCIES: Frequency[] = ['one-time', 'monthly']

export const MIN_DONATION = 5
export const MAX_DONATION = 50000

export const EIN = '88-1757678'

export const TAX_STATEMENT =
  'Confluence Colorado is a 501(c)(3) tax-exempt organization, EIN 88-1757678. ' +
  'Donations are tax-deductible to the extent allowed by law. No goods or services ' +
  'are provided in exchange for contributions.'

// Confluence California is a program of Confluence Colorado, not a separate
// charity, so every California gift must name the legal recipient: on the
// California footer and donate page, and in the Stripe description the donor
// sees at checkout and on the receipt. sites.ts reuses this as `legalLine`.
export const CA_LEGAL_LINE =
  'Confluence California is a program of Confluence Colorado, a 501(c)(3) nonprofit (EIN 88-1757678).'

export const CA_FUND = 'confluence-california'

// The one overlay used on California's sunset photo (home hero, donate hero):
// even and warm, so the sun stays golden instead of going gray.
export const CA_PHOTO_OVERLAY = 'rgba(24, 12, 0, 0.30)'

// Designated funds — money Confluence raises, as fiscal sponsor, for a partner's
// project. Distinct from `program` (a Confluence project of our own): the donor
// gives to Confluence, which holds discretion and control over the funds and
// grants them to the sponsored project. That legal structure is what keeps the
// gift deductible, so `sponsorshipNote` must appear wherever a fund is solicited.
//
// Registry lives here, not in api/, because both the React app and the Node
// serverless function validate against it.
export interface FundContact {
  name: string
  org: string
  email: string
}

export interface Fund {
  slug: string
  title: string
  /** Replaces the generic hero lede on the fund's donate page. */
  heroLede: string
  /** Self-hosted hero background under public/. Never hotlink a partner's site. */
  heroImage: string
  /** One flat overlay replacing the default teal wash + gradient on the hero. */
  heroOverlay?: string
  /** Partner's own logo, shown between the hero and the donate card. Omit when
   *  the site's own wordmark already names the recipient. */
  lockup?: {
    /** Mark artwork, in the colourway for a light background. */
    mark: string
    wordmark: string
    subline: string
  }
  /** Required disclosure, rendered above the standard TAX_STATEMENT. */
  sponsorshipNote: string
  /** Fills the "so 100% of my gift reaches ___" fee-cover sentence. */
  beneficiary: string
  /** Frequency the page opens on. */
  defaultFrequency: Frequency
  /** Replaces the shared PRESETS for this fund. */
  presets: Record<Frequency, number[]>
  /** Named for major gifts, partnerships, and sponsorships. */
  contacts: FundContact[]
  // Flat (non-tiered) impact copy. The tiered IMPACT_TIERS below describe
  // Confluence's own river/farm work and would be false on a fund page.
  // TODO(Shane): confirm tiered impact framing with Roy Kady, then tier these.
  impactOneTime: string
  impactMonthly: string
  /** Sites that route a page for this fund. Absent = Colorado only (see src/site/content.ts).
   *  Spelled out rather than importing SiteId: sites.ts is Vite-only, and this file
   *  also runs in the Node functions. */
  sites?: ('co' | 'ca')[]
}

export const FUNDS: Record<string, Fund> = {
  'kady-youth-sheep-camp': {
    slug: 'kady-youth-sheep-camp',
    title: 'Kady Youth Sheep Camp',
    heroLede:
      'Your gift supports Diné youth in Teec Nos Pos learning the lifeways of sheep and goats, ' +
      'the land, and the loom.',
    heroImage: '/funds/kady-youth-sheep-camp/hero.jpg',
    lockup: {
      mark: '/funds/kady-youth-sheep-camp/ram-night.svg',
      wordmark: 'Kady Youth Sheep Camp',
      subline: 'Apprenticeship',
    },
    sponsorshipNote:
      'Kady Youth Sheep Camp is a fiscally sponsored project of Confluence Colorado. Your gift is ' +
      'made to Confluence Colorado, which retains discretion and control over all funds and grants ' +
      'them in support of the camp.',
    beneficiary: 'the camp',
    // The camp runs on sustaining support, so the page opens on monthly. One-time
    // presets stay small on purpose — larger single gifts, partnerships, and
    // sponsorships are handled by conversation, not checkout (see `contacts`).
    defaultFrequency: 'monthly',
    presets: {
      monthly: [10, 25, 50, 100],
      'one-time': [10, 25, 50],
    },
    contacts: [
      { name: 'Shane Wright', org: 'Confluence Colorado', email: 'shane@confluenceco.org' },
      { name: 'Roy Kady', org: 'Kady Youth Sheep Camp', email: 'roykady@outlook.com' },
    ],
    impactOneTime: 'Your gift keeps Diné youth at camp — herding, tending the land, and weaving.',
    impactMonthly:
      'Your monthly gift sustains the apprenticeship season after season, so the old songs are ' +
      'learned again.',
  },
  // Confluence California's own giving. Not a fiscal sponsorship — it's a program
  // of Confluence Colorado — but it uses the fund machinery so California gifts
  // are designated, reported, and described separately. The California site's
  // /donate defaults to it (SITES.ca.defaultFund).
  [CA_FUND]: {
    slug: CA_FUND,
    title: 'Confluence California',
    heroLede:
      "Your gift connects California's youth to land, water, and community through environmental " +
      'stewardship and outdoor education.',
    heroImage: '/funds/confluence-california/hero.jpg',
    heroOverlay: CA_PHOTO_OVERLAY,
    sponsorshipNote: CA_LEGAL_LINE,
    beneficiary: 'Confluence California',
    defaultFrequency: 'one-time',
    presets: {
      'one-time': [25, 50, 100, 250, 500],
      monthly: [10, 25, 50, 100],
    },
    // TODO(Matt): add a major-gifts contact once matt@confluence-ca.org receives mail.
    contacts: [],
    // TODO(Matt): confirm impact copy.
    impactOneTime: "Your gift connects California's youth to land, water, and community.",
    impactMonthly:
      "Your monthly gift keeps California's youth connected to land, water, and community all year.",
    sites: ['ca'],
  },
}

// hasOwnProperty, not `FUNDS[value] !== undefined` — a plain object literal
// inherits Object.prototype, so an indexed lookup of 'constructor', '__proto__',
// or 'toString' returns a truthy inherited member and would pass validation.
export function isValidFund(value: unknown): value is string {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(FUNDS, value)
}

// Thank-you gifts — fixed support tiers that send the donor a physical item.
// A fund's own site (e.g. kadysheepcamp.org/support) deep-links here with
// `?gift=<id>`; this catalog is the authoritative source for the amount and the
// fair-market value, because Confluence's Stripe account issues the receipt.
//
// Because a gift has fair-market value, the IRS "quid pro quo" rule applies: the
// deductible portion is the amount given MINUS the item's FMV. Low-cost logo
// items (the sticker) fall under the insubstantial-benefit safe harbor and stay
// fully deductible — flagged `tokenGift`.
export const TSHIRT_SIZES = ['S', 'M', 'LG', 'XL', '2XL'] as const
export type TshirtSize = (typeof TSHIRT_SIZES)[number]

export interface GiftTier {
  id: string
  /** The fund this gift is a thank-you for — a `?gift=` only applies on its fund's page. */
  fund: string
  label: string
  amount: number
  /** Fair market value of the item. */
  fmv: number
  /** Low-cost logo item → 100% deductible under the IRS safe harbor; FMV not subtracted. */
  tokenGift?: boolean
  /** Apparel: requires a size and (like all rewards) ships. */
  apparel?: boolean
  /** One-line description shown in the reward summary. */
  blurb: string
}

export const GIFTS: Record<string, GiftTier> = {
  sticker: {
    id: 'sticker',
    fund: 'kady-youth-sheep-camp',
    label: 'Apprenticeship Sticker',
    amount: 15,
    fmv: 2,
    tokenGift: true,
    blurb: 'The camp’s beam-of-light sticker for your bottle, laptop, or truck window.',
  },
  poster: {
    id: 'poster',
    fund: 'kady-youth-sheep-camp',
    label: 'Camp Poster',
    amount: 35,
    fmv: 10,
    blurb: 'The camp’s illustration — the flock lifted in a beam of light — printed and ready to frame.',
  },
  'ram-beam-tee': {
    id: 'ram-beam-tee',
    fund: 'kady-youth-sheep-camp',
    label: 'Ram Beam Tee',
    amount: 75,
    fmv: 25,
    apparel: true,
    blurb: 'The “Apprenticeship” design on a soft black tee. Art by Benjamin Mutton.',
  },
  'rambo-tee': {
    id: 'rambo-tee',
    fund: 'kady-youth-sheep-camp',
    label: 'Rambo Tee',
    amount: 75,
    fmv: 25,
    apparel: true,
    blurb: 'Our churro ram as “Rambo” — a bold black tee for the flock’s fiercest fans.',
  },
  bundle: {
    id: 'bundle',
    fund: 'kady-youth-sheep-camp',
    label: 'The Full Bundle',
    amount: 250,
    fmv: 80,
    apparel: true,
    blurb: 'The whole kit — a tote, both tees, the poster, and a sticker.',
  },
}

export function isValidGift(value: unknown): value is string {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(GIFTS, value)
}

export function isValidSize(value: unknown): value is TshirtSize {
  return typeof value === 'string' && (TSHIRT_SIZES as readonly string[]).includes(value)
}

// Tax-deductible portion of a gift purchase. Token (low-cost logo) items are
// fully deductible; otherwise it's the gift minus the item's fair-market value.
export function deductibleAmount(gift: GiftTier): number {
  return gift.tokenGift ? gift.amount : Math.max(0, gift.amount - gift.fmv)
}

// Stripe nonprofit pricing (2.2% + $0.30). If the negotiated rate moves, this is
// the one place to change it. Amex runs higher (3.5%) but the gross-up can't know
// the card brand pre-payment, so the 2.2% base is used — never under-recovers for
// the common case.
export const FEE_PERCENT = 0.022
export const FEE_FIXED = 0.3

// Suggested amounts differ by frequency.
export const PRESETS: Record<Frequency, number[]> = {
  'one-time': [25, 50, 100, 250, 500],
  monthly: [10, 25, 50, 100],
}

// The amount to gross up to so the org nets `net` dollars after Stripe fees.
export function grossUp(net: number): number {
  return (net + FEE_FIXED) / (1 - FEE_PERCENT)
}

// The dollar add-on shown when the donor opts to cover fees (display value).
export function feeCoverAmount(net: number): number {
  return Math.round((grossUp(net) - net) * 100) / 100
}

// The amount actually charged, in integer cents. When coverFee is true the donor
// pays the grossed-up total; otherwise their chosen amount exactly.
export function chargeCents(net: number, coverFee: boolean): number {
  const gross = coverFee ? grossUp(net) : net
  return Math.round(gross * 100)
}

export function isValidAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount >= MIN_DONATION && amount <= MAX_DONATION
}

export function isValidFrequency(value: unknown): value is Frequency {
  return typeof value === 'string' && (FREQUENCIES as string[]).includes(value)
}

// Impact framing — provisional copy, TODO(Shane): confirm tiers + wording.
// Tiers are matched by "highest threshold ≤ amount"; amounts below the lowest
// threshold (and custom amounts) fall back to the generic line.
interface ImpactTier {
  min: number
  oneTime: string
  monthly: string
}

const IMPACT_TIERS: ImpactTier[] = [
  {
    min: 25,
    oneTime: 'A day on the river for one youth.',
    monthly: 'Sustains a youth’s place on the river all season.',
  },
  {
    min: 50,
    oneTime: 'Native plantings to stabilize a stretch of streambank.',
    monthly: 'Keeps native plantings taking root along the river all year.',
  },
  {
    min: 100,
    oneTime: 'A week of urban farming for a youth crew member.',
    monthly: 'Funds a youth crew member’s urban-farming work month after month.',
  },
  {
    min: 250,
    oneTime: 'Tools and supplies for a restoration crew.',
    monthly: 'Keeps a restoration crew equipped through the season.',
  },
  {
    min: 500,
    oneTime: 'A SPRAY Council field season.',
    monthly: 'Powers SPRAY Council fieldwork every month.',
  },
]

export function impactCopy(amount: number | null, frequency: Frequency, fund?: Fund): string {
  // Fund gifts don't buy Confluence's own river/farm work, so the tiers below
  // don't apply — a sponsored project gets its own flat line.
  if (fund) return frequency === 'monthly' ? fund.impactMonthly : fund.impactOneTime
  if (amount == null || !Number.isFinite(amount) || amount < IMPACT_TIERS[0].min) {
    return frequency === 'monthly'
      ? 'Your monthly gift puts youth to work on the land and water all year long.'
      : 'Your gift puts youth to work on the land and water across Denver.'
  }
  let tier = IMPACT_TIERS[0]
  for (const t of IMPACT_TIERS) {
    if (amount >= t.min) tier = t
  }
  return frequency === 'monthly' ? tier.monthly : tier.oneTime
}
