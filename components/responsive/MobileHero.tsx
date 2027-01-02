"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { slideCopy, type SlideCopy } from "@/lib/slides";

const easeIn = [0.42, 0, 1, 1] as const;
const easeOut = [0, 0, 0.58, 1] as const;

const SLIDE_INTERVAL_MS = 3800;
const TEXT_EXIT_MS = 260;
const TEXT_ENTER_MS = 540;
const ART_OUT_MS = 240;
const ART_IN_MS = 620;
const ART_DELAY_MS = 140;

function Rest({ s }: { s: SlideCopy }) {
  if (!s.regularWords?.length) return <>{s.rest}</>;
  const re = new RegExp(`(${s.regularWords.join("|")})`, "g");
  return (
    <>
      {s.rest.split(re).map((part, i) =>
        s.regularWords!.includes(part) ? (
          <span key={i} className="font-normal text-[color:var(--hero-lead-color)]">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

/** Phone / tablet hero: same copy, art and slide loop as the desktop prototype, laid out fluidly. */
export default function MobileHero() {
  const [slide, setSlide] = useState(0);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    if (rm || window.matchMedia("(min-width: 1024px)").matches) {
      setReady(true);
      return;
    }
    const t = window.setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready || reduced) return;
    const t = window.setInterval(() => setSlide((i) => (i + 1) % slideCopy.length), SLIDE_INTERVAL_MS);
    return () => clearInterval(t);
  }, [ready, reduced]);

  const s = slideCopy[slide];
  const artInTransition = {
    opacity: {
      duration: reduced ? 0 : ART_IN_MS / 1000,
      delay: reduced ? 0 : ART_DELAY_MS / 1000,
      ease: easeOut,
    },
    scale: {
      duration: reduced ? 0 : ART_IN_MS / 1000,
      delay: reduced ? 0 : ART_DELAY_MS / 1000,
      ease: easeOut,
    },
  };
  const artOutTransition = {
    duration: reduced ? 0 : ART_OUT_MS / 1000,
    ease: easeIn,
  };

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-white" aria-roledescription="carousel" aria-label="FirmExpo highlights">
      {/* watermark + glow */}
      <motion.img
        src="/svg/hero-bg.svg"
        alt="FirmExpo exhibition background"
        aria-hidden
        draggable={false}
        className="pointer-events-none absolute -z-10 max-w-none select-none"
        style={{ left: "-35%", top: "-6%", width: "230%" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : 1.2, ease: easeOut }}
      />

      <motion.header
        className="px-5 pt-6 sm:px-8 sm:pt-8"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.7, ease: easeOut }}
        style={{ transformOrigin: "left top" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/svg/logo.svg" alt="FirmExpo — your business on display" width={139} height={78} className="h-auto w-[104px] sm:w-[139px]" />
      </motion.header>

      <div className="mx-auto grid w-full max-w-[1024px] flex-1 items-center gap-4 px-5 pb-8 pt-4 sm:px-8 md:grid-cols-2 md:gap-8 md:pb-12 md:pt-6">
        <div className="relative">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide}
              initial={{ opacity: 0, y: ready ? 18 : 0, x: ready ? 0 : -40 }}
              animate={{ opacity: ready ? 1 : 0, x: 0, y: 0 }}
              exit={{
                opacity: 0,
                y: -12,
                transition: {
                  duration: reduced ? 0 : TEXT_EXIT_MS / 1000,
                  ease: easeIn,
                },
              }}
              transition={{
                duration: reduced ? 0 : TEXT_ENTER_MS / 1000,
                ease: easeOut,
              }}
            >
              <p className="tracking-[0.08em] text-black">
                <span className="block text-[color:var(--hero-lead-color)] text-[24px] font-normal leading-[1.55] sm:text-[32px] md:text-[34px] lg:text-[40px]">{s.lead}</span>
                <span className="block text-[26px] font-bold leading-[1.5] sm:text-[36px] md:text-[38px] lg:text-[50px]">
                  <Rest s={s} />
                </span>
              </p>
              <p className="mt-4 whitespace-pre-line text-[15px] font-medium leading-[1.55] tracking-[0.3em] text-[rgba(24,34,46,0.5)] sm:text-[18px] md:text-[20px]">
                {s.tagline}
              </p>
              {s.button && (
                <Link
                  href="/demo"
                  className="mt-6 inline-flex h-[48px] items-center gap-2 border-b-2 border-r-2 border-[#e5dfdf] bg-brand px-4 text-[17px] text-white transition-transform active:translate-y-px sm:h-[53px] sm:text-[20px]"
                >
                  Explore&nbsp; Demo
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/svg/arrow.svg" alt="Arrow pointing to the demo" aria-hidden width={40} height={8} />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative mx-auto h-[34svh] min-h-[220px] w-full max-w-[560px] sm:h-[38svh] md:h-[56svh]">
          {slideCopy.map((x, i) => {
            const active = ready && slide === i;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <motion.img
                key={x.src}
                src={x.src}
                alt={x.alt}
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain"
                initial={false}
                animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.97 }}
                transition={active ? artInTransition : artOutTransition}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
