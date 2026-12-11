import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { HERO_POLAROID_SLIDES } from '../data/editorialContent';
import {
  getActivePolaroidPair,
  getNextCycleIndex,
  type InquiryRole,
  type PolaroidSlide,
} from '../utils/editorialLogic';

const HERO_HEADLINE_LINES = [
  { text: 'INFLUENCE', accent: false },
  { text: 'THAT DRIVES', accent: false },
  { text: 'CULTURE &', accent: false },
  { text: 'REVENUE.', accent: true },
] as const;

interface PolaroidCardProps {
  slide: PolaroidSlide;
  rotationClass: string;
  zIndexClass: string;
  offsetClass: string;
  onCardClick: () => void;
  testId: string;
}

function PolaroidCard({
  slide,
  rotationClass,
  zIndexClass,
  offsetClass,
  onCardClick,
  testId,
}: PolaroidCardProps) {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const isBroken = Boolean(failedSrcs[slide.src]);

  return (
    <button
      type="button"
      onClick={onCardClick}
      aria-label={
        slide.role
          ? `Inquire for ${slide.caption}`
          : `View next editorial campaign photo (current: ${slide.caption})`
      }
      data-testid={testId}
      className={`group text-left bg-white p-2.5 pb-6 sm:p-3 sm:pb-7 md:p-3.5 md:pb-8 shadow-[0_22px_50px_rgba(13,17,23,0.16)] ring-1 ring-[#0D1117]/[0.06] transition-transform duration-300 ease-out hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25] cursor-pointer ${rotationClass} ${zIndexClass} ${offsetClass}`}
    >
      <div
        className={`relative w-full aspect-[3/4] overflow-hidden ${slide.frameBgClass ?? 'bg-[#181818]'}`}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {isBroken ? (
              <div className="w-full h-full flex flex-col justify-end p-4 bg-gradient-to-br from-[#232323] via-[#141414] to-[#0D1117] text-white">
                {slide.location && (
                  <span className="text-[10px] tracking-[0.16em] uppercase text-[#C81E25] font-semibold">
                    {slide.location}
                  </span>
                )}
                <span className="font-serif text-sm mt-1 text-white/90">{slide.caption}</span>
              </div>
            ) : (
              <img
                src={slide.src}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSrcs((prev) => ({
                    ...prev,
                    [slide.src]: true,
                  }))
                }
                className={
                  slide.imageClassName ?? 'w-full h-full object-cover object-top scale-[1.04] select-none'
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pt-3.5 px-0.5 flex items-baseline justify-between gap-2 leading-none">
        <span className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.09em] text-[#0D1117] group-hover:text-[#C81E25] transition-colors whitespace-nowrap">
          {slide.caption}
        </span>
        {slide.location && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#0D1117]/45 whitespace-nowrap">
            {slide.location}
          </span>
        )}
      </div>
    </button>
  );
}

interface HeroSectionProps {
  onSelectRole?: (role: InquiryRole) => void;
}

export function HeroSection({ onSelectRole }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [cycleIndex, setCycleIndex] = useState(0);
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Distinct counter-directional scroll parallax on the two overlapping Polaroids
  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const leftCardRotate = useTransform(scrollYProgress, [0, 1], [0, -3.5]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const rightCardRotate = useTransform(scrollYProgress, [0, 1], [0, 3.5]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const shouldCycle = HERO_POLAROID_SLIDES.length > 2;

  useEffect(() => {
    if (prefersReducedMotion || !shouldCycle) {
      return;
    }
    const intervalId = window.setInterval(() => {
      setCycleIndex((prev) => getNextCycleIndex(prev, HERO_POLAROID_SLIDES.length));
    }, 3500);
    return () => window.clearInterval(intervalId);
  }, [prefersReducedMotion, shouldCycle]);

  const pair = getActivePolaroidPair(HERO_POLAROID_SLIDES, cycleIndex);
  const handleCardAction = (slide: PolaroidSlide) => {
    if (slide.role && onSelectRole) {
      onSelectRole(slide.role);
      return;
    }
    if (shouldCycle) {
      setCycleIndex((prev) => getNextCycleIndex(prev, HERO_POLAROID_SLIDES.length));
    }
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="bg-[#F4F3EE] text-[#0D1117] pt-10 pb-24 md:pt-16 md:pb-28 lg:pt-20 lg:pb-32 overflow-x-clip"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-8 items-center">
          {/* Left Column: Staggered Masked Monumental Headline */}
          <motion.div
            className="lg:col-span-7"
            style={prefersReducedMotion ? undefined : { y: headlineY }}
          >
            <h1 className="font-display uppercase text-[#0D1117] leading-[0.94] tracking-[-0.02em] text-[clamp(3.6rem,11vw,7.75rem)] lg:text-[clamp(4.4rem,7.2vw,7.75rem)]">
              {HERO_HEADLINE_LINES.map((line, index) => (
                <span key={line.text} className="block overflow-hidden pb-[0.04em]">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: prefersReducedMotion ? 0 : index * 0.085,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`block ${line.accent ? 'text-[#C81E25]' : 'text-[#0D1117]'}`}
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 md:mt-9 max-w-[36rem] text-[15px] md:text-[17px] leading-[1.6] text-[#0D1117]/75 font-normal"
            >
              Full-service talent management for digital creators, cultural icons, and
              category-defining brands.
            </motion.p>
          </motion.div>

          {/* Right Column: Overlapping Oppositely Tilted Polaroid Cards with Scroll Parallax */}
          {pair && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div
                className="relative w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[480px] min-h-[340px] sm:min-h-[430px] lg:min-h-[470px] flex items-center justify-center"
                data-testid="hero-polaroid-stack"
                data-cycle-index={cycleIndex}
              >
                <div className="relative w-full flex items-center justify-center">
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 28, rotate: -7 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { y: leftCardY, rotate: leftCardRotate }
                    }
                    className="w-[54%] sm:w-[53%] shrink-0 will-change-transform"
                  >
                    <PolaroidCard
                      slide={pair.primary}
                      rotationClass="-rotate-4"
                      zIndexClass="relative z-10 hover:z-30"
                      offsetClass="translate-x-2 -translate-y-4 sm:translate-x-2 sm:-translate-y-6 w-full"
                      onCardClick={() => handleCardAction(pair.primary)}
                      testId="polaroid-card-left"
                    />
                  </motion.div>

                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 36, rotate: 8 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { y: rightCardY, rotate: rightCardRotate }
                    }
                    className="w-[54%] sm:w-[53%] shrink-0 will-change-transform"
                  >
                    <PolaroidCard
                      slide={pair.secondary}
                      rotationClass="rotate-5"
                      zIndexClass="relative z-20 hover:z-30"
                      offsetClass="-translate-x-2 translate-y-6 sm:-translate-x-2 sm:translate-y-8 w-full"
                      onCardClick={() => handleCardAction(pair.secondary)}
                      testId="polaroid-card-right"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
