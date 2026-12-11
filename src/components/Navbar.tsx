import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/editorialContent';
import { getLetterMagnifyState } from '../utils/wordmarkMotion';

const NAVBAR_WORDMARK_LETTERS = ['O', 'M', 'N', 'I', 'H', 'Y', 'P', 'E'] as const;

function OmnihypeWordmark() {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <span
      onMouseLeave={() => setHoveredIndex(null)}
      data-testid="navbar-wordmark"
      className="inline-flex items-baseline font-display text-[28px] md:text-[34px] uppercase leading-[0.94] tracking-[-0.02em] select-none py-1"
    >
      {NAVBAR_WORDMARK_LETTERS.map((letter, index) => {
        const target = getLetterMagnifyState(index, hoveredIndex, Boolean(prefersReducedMotion));

        return (
          <motion.span
            key={`${letter}-${index}`}
            data-testid={`navbar-wordmark-letter-${index}`}
            onMouseEnter={() => setHoveredIndex(index)}
            animate={{
              scale: target.scale,
              y: target.y,
              color: target.color,
            }}
            transition={{
              scale: { type: 'spring', stiffness: 440, damping: 24, mass: 0.6 },
              y: { type: 'spring', stiffness: 440, damping: 24, mass: 0.6 },
              color: { duration: 0.14, ease: 'easeOut' },
            }}
            className="inline-block px-[0.02em] origin-bottom will-change-transform"
          >
            {letter}
          </motion.span>
        );
      })}
    </span>
  );
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-40 bg-[#F4F3EE]/95 backdrop-blur-sm border-b border-[#0D1117]/[0.07]">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 h-16 md:h-20 flex items-center justify-between gap-8">
        <a
          href="#home"
          aria-label="Omnihype Media Home"
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25]"
        >
          <OmnihypeWordmark />
        </a>

        <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-7 md:gap-10">
          {NAV_ITEMS.map((item) => {
            const isContact = item.href === '#contact';

            if (isContact) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  data-testid="nav-contact-cta"
                  className="cta-shine-contact inline-flex items-center justify-center rounded-full border border-[#0D1117] bg-[#0D1117] px-4 py-1.5 text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.12em] text-[#F4F3EE] hover:bg-[#C81E25] hover:border-[#C81E25] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            }

            return (
              <a
                key={item.label}
                href={item.href}
                className="group relative py-1.5 text-[11px] md:text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0D1117] hover:text-[#C81E25] focus-visible:text-[#C81E25] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none"
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C81E25] origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-200 ease-out"
                />
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="sm:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-[#0D1117] hover:text-[#C81E25] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E25]"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Continuous spring-smoothed crimson scroll progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] w-full bg-[#C81E25] origin-left pointer-events-none"
      />

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-nav-panel"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="sm:hidden border-t border-[#0D1117]/10 bg-[#F4F3EE] px-6 py-4"
          >
            <ul className="flex flex-col divide-y divide-[#0D1117]/[0.08]">
              {NAV_ITEMS.map((item) => {
                const isContact = item.href === '#contact';
                return (
                  <li key={item.label} className={isContact ? 'pt-3 pb-1' : ''}>
                    <a
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={
                        isContact
                          ? 'cta-shine-contact inline-flex items-center justify-center rounded-full border border-[#0D1117] bg-[#0D1117] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F3EE] hover:bg-[#C81E25] hover:border-[#C81E25] transition-colors'
                          : 'block py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D1117] hover:text-[#C81E25] transition-colors'
                      }
                    >
                      <span className={isContact ? 'relative z-10' : undefined}>{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
