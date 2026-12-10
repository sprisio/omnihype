import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';
import { SERVICES_LIST, type ServiceItem } from '../data/editorialContent';

function getPopoverAlignmentClass(index: number, total: number): string {
  if (index === 0) {
    return 'left-0';
  }
  if (index >= total - 2) {
    return 'right-0';
  }
  return 'left-1/2 -translate-x-1/2';
}

function DesktopServiceItem({
  service,
  index,
  total,
  isActive,
  onOpen,
  onClose,
  onTogglePin,
}: {
  service: ServiceItem;
  index: number;
  total: number;
  isActive: boolean;
  onOpen: () => void;
  onClose: () => void;
  onTogglePin: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [placeBelow, setPlaceBelow] = useState(false);
  const alignmentClass = getPopoverAlignmentClass(index, total);

  const checkPlacement = () => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (rect) {
      // Flip below if hovering when the strip sits near the top of the viewport under the sticky navbar
      setPlaceBelow(rect.top < 360);
    }
  };

  const handleOpen = () => {
    checkPlacement();
    onOpen();
  };

  const handleToggle = () => {
    checkPlacement();
    onTogglePin();
  };

  return (
    <motion.div
      ref={wrapperRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.45,
        delay: prefersReducedMotion ? 0 : index * 0.055,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative inline-flex items-center"
      onMouseEnter={handleOpen}
      onMouseLeave={onClose}
    >
      <button
        type="button"
        onFocus={handleOpen}
        onClick={handleToggle}
        aria-expanded={isActive}
        aria-controls={`desktop-service-card-${service.id}`}
        className={`relative py-2 text-[15px] xl:text-[16.5px] font-medium tracking-[0.005em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C81E25] ${
          isActive ? 'text-white' : 'text-white/80 hover:text-white'
        }`}
      >
        <span>{service.label}</span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 right-0 bottom-0.5 h-[2px] bg-white origin-left transition-transform duration-200 ease-out ${
            isActive ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
      </button>

      <AnimatePresence>
        {isActive && (
          <motion.div
            id={`desktop-service-card-${service.id}`}
            role="region"
            aria-label={service.title}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: placeBelow ? -10 : 10, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: placeBelow ? -8 : 8, scale: 0.98 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute ${
              placeBelow ? 'top-full mt-5' : 'bottom-full mb-5'
            } z-30 w-[370px] lg:w-[420px] bg-[#181818] border border-[#2A2A2A] p-7 shadow-[0_24px_64px_rgba(0,0,0,0.88)] ${alignmentClass}`}
          >
            <h3 className="font-display uppercase text-[26px] leading-[1.0] tracking-[0.01em] text-white">
              {service.title}
            </h3>
            <p className="mt-2.5 text-[14px] font-bold italic leading-snug text-white/95">
              {service.tagline}
            </p>
            <div className="mt-4 space-y-3 text-[13.5px] leading-[1.65] text-white/75 tracking-[0.01em]">
              <p>{service.paragraphs[0]}</p>
              <p>{service.paragraphs[1]}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function ServicesStrip() {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(
    SERVICES_LIST[0]?.id ?? null
  );
  const sectionRef = useRef<HTMLElement | null>(null);

  const activeDesktopId = hoveredId ?? pinnedId;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHoveredId(null);
        setPinnedId(null);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (sectionRef.current && !sectionRef.current.contains(event.target as Node)) {
        setPinnedId(null);
        setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="bg-[#000000] text-white pt-16 pb-28 md:pt-28 md:pb-44 lg:pt-36 lg:pb-52 scroll-mt-20"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-16">
        <motion.div
          initial={prefersReducedMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="h-px w-full bg-white/[0.12] origin-left"
          aria-hidden="true"
        />

        <div className="pt-16 md:pt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-baseline">
          {/* Left Column: Heading */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-2"
          >
            <h2
              id="services-heading"
              className="text-[28px] font-medium tracking-[-0.01em] text-white leading-tight"
            >
              Services
            </h2>
          </motion.div>

          {/* Right Column: Desktop Inline Pipe Strip with Floating Charcoal Popovers */}
          <div className="lg:col-span-10 lg:flex lg:justify-end">
            <div
              className="hidden md:flex flex-wrap xl:flex-nowrap items-center gap-y-4"
              data-testid="desktop-services-strip"
            >
              {SERVICES_LIST.map((service, index) => (
                <Fragment key={service.id}>
                  <DesktopServiceItem
                    service={service}
                    index={index}
                    total={SERVICES_LIST.length}
                    isActive={activeDesktopId === service.id}
                    onOpen={() => setHoveredId(service.id)}
                    onClose={() => setHoveredId((curr) => (curr === service.id ? null : curr))}
                    onTogglePin={() =>
                      setPinnedId((curr) => (curr === service.id ? null : service.id))
                    }
                  />
                  {index < SERVICES_LIST.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="text-[#C81E25] mx-3 xl:mx-4 text-lg font-normal select-none leading-none"
                    >
                      |
                    </span>
                  )}
                </Fragment>
              ))}
            </div>

            {/* Mobile: Smooth Expandable Accordion Cards */}
            <div
              className="md:hidden border-t border-white/15"
              data-testid="mobile-services-accordion"
            >
              {SERVICES_LIST.map((service) => {
                const isExpanded = mobileExpandedId === service.id;
                return (
                  <div key={service.id} className="border-b border-white/15">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpandedId((curr) => (curr === service.id ? null : service.id))
                      }
                      aria-expanded={isExpanded}
                      aria-controls={`mobile-service-panel-${service.id}`}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C81E25]"
                    >
                      <span
                        className={`text-[18px] font-medium tracking-[0.01em] transition-colors ${
                          isExpanded ? 'text-white' : 'text-white/80'
                        }`}
                      >
                        {service.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center justify-center w-8 h-8 shrink-0 text-[#C81E25] transition-transform duration-200 ${
                          isExpanded ? 'rotate-45' : 'rotate-0'
                        }`}
                      >
                        <Plus className="w-5 h-5" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          id={`mobile-service-panel-${service.id}`}
                          initial={
                            prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mb-6 bg-[#181818] border border-[#2A2A2A] p-6">
                            <h3 className="font-display uppercase text-[24px] leading-[1.0] tracking-[0.01em] text-white">
                              {service.title}
                            </h3>
                            <p className="mt-2.5 text-[14px] font-bold italic leading-snug text-white/95">
                              {service.tagline}
                            </p>
                            <div className="mt-4 space-y-3 text-[14px] leading-[1.65] text-white/75">
                              <p>{service.paragraphs[0]}</p>
                              <p>{service.paragraphs[1]}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
