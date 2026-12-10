import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSite } from '../site/useSite'

/**
 * Full-viewport photo hero. The photo, its treatment, and the scrims come from
 * the site config (src/site/sites.ts). Text sits in the bottom third over a
 * dark upward gradient for legibility.
 */
export default function Hero() {
  const reduced = useReducedMotion()
  const { home, hero } = useSite()

  return (
    <section
      className="relative h-dvh min-h-[680px] overflow-hidden"
      aria-labelledby="hero-heading"
    >

      {/* ── PHOTO ── */}
      <img
        src={hero.image}
        alt=""
        aria-hidden="true"
        className={hero.imgClass}
        style={{ filter: hero.filter }}
      />

      {hero.tint && (
        <div className="absolute inset-0" style={{ background: hero.tint }} aria-hidden="true" />
      )}

      {hero.overlays.map((o, i) => (
        <div key={i} className={o.className} style={{ background: o.background }} aria-hidden="true" />
      ))}

      {/* ── TEXT — held low (in the dark gradient) but kept clear of the fixed
            nav. pt reserves the nav's height so the block can't slide under it
            on short viewports; justify-end keeps it anchored toward the bottom. ── */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-end pt-28 md:pt-32 pb-10 md:pb-16 px-6 z-10"
      >
        <motion.div
          className="max-w-4xl mx-auto text-center w-full"
          initial={reduced ? undefined : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
        >
          {home.eyebrow && (
            <p className="font-display font-semibold text-xs md:text-sm uppercase tracking-poster text-cc-sky mb-2 md:mb-4">
              {home.eyebrow}
            </p>
          )}

          <h1
            id="hero-heading"
            className="font-display font-bold uppercase text-white leading-none mb-3 md:mb-5"
            style={{ fontSize: 'clamp(2.4rem, 6.5vw, 5rem)', letterSpacing: '0.05em', textShadow: hero.headlineShadow }}
          >
            At the{' '}
            <span className="text-cc-sky">Confluence</span>
            <br />
            <span style={{ fontSize: '0.62em', letterSpacing: '0.1em' }}>
              of People &amp; Place
            </span>
          </h1>

          <p
            className="font-body text-white/80 max-w-xl mx-auto leading-relaxed mb-6 md:mb-8"
            style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.15rem)' }}
          >
            {home.subhead}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/projects"
              className="font-display font-bold uppercase tracking-display text-cc-navy bg-white px-8 py-4 rounded text-sm md:text-base transition-all duration-200 hover:bg-cc-sand hover:scale-105 shadow-lg"
            >
              Explore Projects
            </Link>
            <Link
              to="/donate"
              className="font-display font-bold uppercase tracking-display text-white px-8 py-4 rounded text-sm md:text-base transition-all duration-200 hover:scale-105 shadow-lg bg-cc-orange"
            >
              Support Our Work
            </Link>
          </div>
        </motion.div>
      </div>


    </section>
  )
}
