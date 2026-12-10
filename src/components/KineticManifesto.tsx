import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MANIFESTO_LINES } from '../data/editorialContent';

function KineticStatementLine({
  line,
  index,
  isFinalLine,
}: {
  line: string;
  index: number;
  isFinalLine: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const lineRef = useRef<HTMLLIElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: lineRef,
    offset: ['start 0.96', 'center 0.52', 'end 0.08'],
  });

  // Continuous scroll-linked kinetic sweep: rises, slides horizontally into alignment, and illuminates sharply as it enters focus
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.55, 1], [0.18, 1, 1, 0.32]);
  const y = useTransform(scrollYProgress, [0, 0.42, 1], [48, 0, -14]);
  const x = useTransform(scrollYProgress, [0, 0.42, 1], [28, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.96, 1, 0.98]);

  const hasTrailingPeriod = line.endsWith('.');
  const textWithoutPeriod = hasTrailingPeriod ? line.slice(0, -1) : line;

  return (
    <motion.li
      ref={lineRef}
      data-testid={`manifesto-line-${index}`}
      style={
        prefersReducedMotion
          ? undefined
          : {
              opacity,
              y,
              x,
              scale,
              transformOrigin: 'left center',
            }
      }
      className="font-display uppercase text-white leading-[0.94] tracking-[-0.02em] text-[clamp(3.35rem,11.5vw,8.75rem)] md:text-[clamp(3.8rem,8.4vw,8.75rem)] will-change-transform"
    >
      {isFinalLine && hasTrailingPeriod ? (
        <>
          <span>{textWithoutPeriod}</span>
          <span className="text-[#C81E25]">.</span>
        </>
      ) : hasTrailingPeriod ? (
        <>
          <span>{textWithoutPeriod}</span>
          <span className="text-[#C81E25]/90">.</span>
        </>
      ) : (
        line
      )}
    </motion.li>
  );
}

export function KineticManifesto() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'end 0.25'],
  });

  const weOpacity = useTransform(scrollYProgress, [0, 0.18, 0.9, 1], [0.25, 1, 1, 0.4]);
  const weY = useTransform(scrollYProgress, [0, 0.2], [32, 0]);

  return (
    <section
      ref={sectionRef}
      id="roster"
      aria-label="Agency manifesto"
      className="bg-[#000000] text-white py-28 md:py-44 lg:py-52"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
          {/* Left Column: Giant Condensed Sticky WE */}
          <div className="md:col-span-4 lg:col-span-4 md:sticky md:top-32">
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: weOpacity, y: weY }}
              className="font-display uppercase text-white leading-[0.92] tracking-[-0.02em] text-[clamp(4.25rem,12vw,9.25rem)] md:text-[clamp(4.5rem,9vw,9.25rem)] select-none will-change-transform"
            >
              WE
            </motion.div>
          </div>

          {/* Right Column: Scroll-Driven Monumental Kinetic Statements */}
          <div className="md:col-span-8 lg:col-span-8">
            <ul
              className="flex flex-col space-y-2 sm:space-y-3 md:space-y-4"
              aria-label="What Omnihype Media does"
            >
              {MANIFESTO_LINES.map((line, index) => (
                <KineticStatementLine
                  key={line}
                  line={line}
                  index={index}
                  isFinalLine={index === MANIFESTO_LINES.length - 1}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
