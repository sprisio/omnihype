import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { FOOTER_NAV_LINKS, FOOTER_SOCIAL_LINKS } from '../data/editorialContent';
import type { InquiryRole } from '../utils/editorialLogic';

interface FooterSectionProps {
  onOpenInquiry: (role: InquiryRole) => void;
  onOpenPartnerDesk: () => void;
}

const WORDMARK_LETTERS = ['O', 'M', 'N', 'I', 'H', 'Y', 'P', 'E'] as const;

const wordmarkContainerVariants = {
  hidden: {
    transition: {
      staggerChildren: 0.025,
      staggerDirection: -1,
    },
  },
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

const wordmarkLetterVariants = {
  hidden: {
    opacity: 0,
    y: 36,
    filter: 'blur(16px)',
    scale: 0.94,
    transition: {
      duration: 0.28,
      ease: [0.4, 0, 1, 1] as const,
    },
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    scale: 1,
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export function FooterSection({ onOpenInquiry, onOpenPartnerDesk }: FooterSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [joinMenuOpen, setJoinMenuOpen] = useState(false);
  const joinMenuRef = useRef<HTMLDivElement | null>(null);
  const wordmarkTriggerRef = useRef<HTMLDivElement | null>(null);

  // Re-triggers every time the user scrolls away and scrolls back to the bottom
  const isWordmarkInView = useInView(wordmarkTriggerRef, {
    once: false,
    amount: 0.25,
  });

  useEffect(() => {
    if (!joinMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setJoinMenuOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (joinMenuRef.current && !joinMenuRef.current.contains(event.target as Node)) {
        setJoinMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [joinMenuOpen]);

  const handleSelectRole = (role: InquiryRole) => {
    setJoinMenuOpen(false);
    onOpenInquiry(role);
  };

  return (
    <footer id="contact" className="bg-[#000000] text-white">
      {/* Full-width 4px crimson divider bar with smooth horizontal sweep */}
      <div className="w-full h-1 bg-[#C81E25]/25" aria-hidden="true">
        <motion.div
          initial={prefersReducedMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: false, amount: 0.1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full bg-[#C81E25] origin-left"
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16 pt-20 md:pt-28 pb-6 md:pb-10">
        {/* Upper Footer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-start pb-16 md:pb-24">
          {/* Left: CTA Headline + JOIN US Two-Option Selector */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <h2 className="text-[clamp(2.25rem,4.4vw,3.85rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-white [text-wrap:balance]">
              Ready to scale? Let&apos;s talk.
            </h2>

            <div ref={joinMenuRef} className="mt-8 md:mt-10 relative inline-block">
              <button
                type="button"
                data-testid="footer-join-cta"
                onClick={() => setJoinMenuOpen((open) => !open)}
                aria-expanded={joinMenuOpen}
                aria-controls="join-us-options"
                className={`inline-flex items-center justify-center gap-2.5 rounded-full border border-white px-8 py-3.5 text-[12px] md:text-[13px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25] ${
                  joinMenuOpen
                    ? 'bg-white text-[#000000]'
                    : 'cta-shine-join bg-transparent text-white hover:bg-white hover:text-[#000000]'
                }`}
              >
                <span className="relative z-10">JOIN US</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`relative z-10 w-4 h-4 transition-transform duration-200 ${
                    joinMenuOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              </button>

              <AnimatePresence>
                {joinMenuOpen && (
                  <motion.div
                    id="join-us-options"
                    role="menu"
                    aria-label="Join Omnihype Media options"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-3 sm:absolute sm:left-0 sm:top-full z-30 w-full sm:w-[320px] bg-[#181818] border border-[#2A2A2A] shadow-[0_24px_60px_rgba(0,0,0,0.85)] divide-y divide-[#2A2A2A]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectRole('creator')}
                      className="group w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.08]"
                    >
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C81E25]">
                          01
                        </span>
                        <span className="mt-0.5 block text-[14px] font-semibold text-white">
                          As Creator / Influencer
                        </span>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0"
                      />
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectRole('brand')}
                      className="group w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.05] transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-white/[0.08]"
                    >
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C81E25]">
                          02
                        </span>
                        <span className="mt-0.5 block text-[14px] font-semibold text-white">
                          As Brand
                        </span>
                      </div>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 text-white/50 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0"
                      />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right: 2 Link Columns */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 grid grid-cols-2 gap-10 lg:pt-2"
          >
            <nav aria-label="Footer navigation">
              <ul className="space-y-3.5">
                {FOOTER_NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-[15px] text-white/80 hover:text-white transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Social media links">
              <ul className="space-y-3.5">
                {FOOTER_SOCIAL_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-[15px] text-white/80 hover:text-white transition-colors duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25]"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-4 h-4 text-white/60 group-hover:text-[#C81E25] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        </div>

        {/* Middle Metadata Row */}
        <div className="border-t border-white/[0.12] pt-8 pb-10 md:pb-14 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-8 text-[13px] md:text-[14px]">
          <button
            type="button"
            onClick={onOpenPartnerDesk}
            className="self-start text-[#777777] hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25]"
          >
            Partner Desk
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-12">
            <a
              href="mailto:omnihypemedia@gmail.com"
              className="text-white/90 hover:text-[#C81E25] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25]"
            >
              omnihypemedia@gmail.com
            </a>
            <p className="text-[#777777]">©2026 Omnihype Media. All rights reserved.</p>
          </div>
        </div>

        {/* Bottom Anchor: Edge-to-Edge Bold Serif OMNIHYPE with Repeating Blur Letter-by-Letter Reveal */}
        <div
          ref={wordmarkTriggerRef}
          data-testid="footer-wordmark"
          data-in-view={isWordmarkInView ? 'true' : 'false'}
          className="w-full pt-4 pb-2 select-none [container-type:inline-size]"
          aria-hidden="true"
        >
          <motion.div
            variants={wordmarkContainerVariants}
            initial={prefersReducedMotion ? 'visible' : 'hidden'}
            animate={prefersReducedMotion || isWordmarkInView ? 'visible' : 'hidden'}
            className="w-full flex items-baseline justify-between font-serif font-bold uppercase text-white leading-[0.84] tracking-[-0.03em] text-[17.2cqw]"
          >
            {WORDMARK_LETTERS.map((letter, index) => (
              <motion.span
                key={`${letter}-${index}`}
                variants={wordmarkLetterVariants}
                data-testid={`footer-wordmark-letter-${index}`}
                className="inline-block will-change-[transform,opacity,filter]"
              >
                {letter}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
