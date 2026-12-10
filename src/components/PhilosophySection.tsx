import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PHILOSOPHY_PARAGRAPHS } from '../data/editorialContent';
import { calculateParagraphIllumination } from '../utils/editorialLogic';

function IlluminatedParagraph({ text, index }: { text: string; index: number }) {
  const prefersReducedMotion = useReducedMotion();
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: paragraphRef,
    offset: ['start 0.85', 'end 0.15'],
  });

  const opacity = useTransform(scrollYProgress, (progress) =>
    prefersReducedMotion ? 1 : calculateParagraphIllumination(progress, 0.28, 1)
  );
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -10]);

  return (
    <motion.p
      ref={paragraphRef}
      style={prefersReducedMotion ? undefined : { opacity, y }}
      data-testid={`philosophy-paragraph-${index}`}
      className="text-[clamp(1.35rem,2.2vw,2.15rem)] font-medium leading-[1.42] tracking-[-0.015em] text-white will-change-[opacity,transform]"
    >
      {text}
    </motion.p>
  );
}

export function PhilosophySection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.65', 'end 0.65'],
  });

  const railScaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      aria-labelledby="philosophy-heading"
      className="bg-[#111111] text-white pt-28 pb-36 md:pt-40 md:pb-52 lg:pt-48 lg:pb-60 scroll-mt-16"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Column: Sticky Eyebrow + Headline + Scroll-Linked Crimson Reading Rail */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#C81E25]"
            >
              OUR PHILOSOPHY
            </motion.p>
            <motion.h2
              id="philosophy-heading"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-[clamp(2.15rem,3.6vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-white [text-wrap:balance]"
            >
              Attention engineered. Careers compounded.
            </motion.h2>

            {/* Subtle scroll-linked crimson progress rail beneath sticky title */}
            <div className="mt-8 w-28 h-[2px] bg-white/15 overflow-hidden" aria-hidden="true">
              <motion.div
                style={prefersReducedMotion ? undefined : { scaleX: railScaleX }}
                className="h-full w-full bg-[#C81E25] origin-left"
              />
            </div>
          </div>

          {/* Right Column: Scroll-Linked Illuminating Editorial Paragraphs */}
          <div className="lg:col-span-7 space-y-24 md:space-y-32 lg:space-y-40 lg:pt-8">
            {PHILOSOPHY_PARAGRAPHS.map((paragraph, index) => (
              <IlluminatedParagraph key={index} text={paragraph} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
