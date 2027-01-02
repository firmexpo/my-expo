/* eslint-disable @next/next/no-img-element */
"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { logoPieces, platformLeaves, watermarkLetters } from "@/lib/heroData";
import Headline1 from "@/components/generated/Headline1";
import Headline2 from "@/components/generated/Headline2";
import Headline3 from "@/components/generated/Headline3";
import Headline4 from "@/components/generated/Headline4";
import Headline5 from "@/components/generated/Headline5";
import Headline6 from "@/components/generated/Headline6";

/* Easings used by the prototype's transitions */
const easeIn = [0.42, 0, 1, 1] as const;
const easeOut = [0, 0, 0.58, 1] as const;
const gentle = [0.4, 0, 0.2, 1] as const;

/*
 * Prototype timeline (ms, cumulative). Each step is one "Change to" in the design:
 * 0 scattered logo  -> 1 assembled (500 ease-in) -> 2 shrinks to centre (500 ease-in)
 * -> 3 moves into navbar, nav links appear (500) -> 4 watermark slides in (800 linear)
 * -> 5 glow settles (1022 gentle) -> 7 headline slides in (500, step 6 is a timing beat)
 * -> 8 booth illustration flies in (800 ease-out) -> 9 slide loop (1000 transition / 2800 hold)
 */
const TIMES = [100, 600, 1100, 1600, 2400, 3422, 3805, 4305, 5105 + 800];
const SLIDE_INTERVAL_MS = 1000 + 2800;
const SLIDE_EXIT_MS = 260;
const SLIDE_ENTER_MS = 560;
const SLIDE_ART_OUT_MS = 220;
const SLIDE_ART_IN_MS = 560;
const SLIDE_ART_DELAY_MS = 160;
const HEADLINES = [Headline1, Headline2, Headline3, Headline4, Headline5, Headline6];
const SLIDES = [
  { src: "/svg/hero-1.svg", x: 300, y: 238, w: 1106, h: 701 },
  { src: "/svg/hero-2.svg", x: 683, y: 101, w: 832, h: 829 },
  { src: "/svg/hero-3.svg", x: 700, y: 49, w: 797, h: 766 },
  { src: "/svg/hero-4.svg", x: 593, y: 101, w: 925, h: 829 },
  { src: "/svg/hero-5.svg", x: 683, y: 179, w: 824, h: 535 },
  { src: "/svg/hero-6.svg", x: 617, y: -40, w: 956, h: 956 },
];
const SLIDE_LABELS = [
  "Digital exhibition booth",
  "Library of industries",
  "Industrial events locator",
  "Live convention and summit",
  "Build connections",
  "FirmExpo community",
];

export default function Hero() {
  const desktop = useMediaQuery(DESKTOP_QUERY, true);
  const [step, setStep] = useState(0);
  const [slide, setSlide] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!desktop) return;
    const q = new URLSearchParams(window.location.search);
    if (q.has("freeze")) {
      // debugging aid: render a fixed prototype state, e.g. ?freeze=9&slide=2
      setReduced(true);
      setStep(Number(q.get("freeze")));
      setSlide(Number(q.get("slide") ?? 0));
      return;
    }
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) {
      setReduced(true);
      setStep(9);
      setSlide(0);
      return;
    }
    const timers = TIMES.map((t, i) => window.setTimeout(() => setStep(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, [desktop]);

  useEffect(() => {
    if (step < 9 || reduced) return;
    let t: number;
    const go = (next: number, delay: number) => {
      t = window.setTimeout(() => {
        setSlide(next);
        go(next === 5 ? 1 : next + 1, SLIDE_INTERVAL_MS);
      }, delay);
    };
    go(1, 0);
    return () => clearTimeout(t);
  }, [step, reduced]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState<{ W: number; vh: number } | null>(null);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setDim({ W: el.clientWidth, vh: window.innerHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [desktop]);
  const W = dim?.W ?? 1520;
  const vh = dim?.vh ?? 981;
  const pad = Math.min(80, Math.max(16, W * 0.04));
  const sPage = Math.min(1, (W - 2 * pad) / 1520); // same page scale as <Stage>
  const sc = Math.min(sPage, Math.max(0.5, vh / 981)); // hero content also fits the screen height
  const artLeft = (W - 1520 * sPage) / 2;
  const H = 981 * sc;
  const logoShift = (artLeft - (W - 1520 * sc) / 2) / sc;

  if (!desktop) return null;
  const dur = (ms: number) => (reduced ? 0 : ms / 1000);
  const pose = step >= 3 ? "s3" : step >= 2 ? "s2" : step >= 1 ? "s1" : "s0";
  const inSlides = step >= 9;
  const activeSlide =
    inSlides && Number.isFinite(slide)
      ? Math.min(HEADLINES.length - 1, Math.max(0, Math.floor(slide)))
      : 0;
  const ActiveHeadline = HEADLINES[activeSlide];
  const BG = step >= 4 ? "p4" : "p7";
  const origin = step >= 4 ? [-120.5, -228] : [-1383, -1];
  const artInTransition = {
    opacity: {
      duration: dur(SLIDE_ART_IN_MS),
      delay: dur(SLIDE_ART_DELAY_MS),
      ease: easeOut,
    },
    scale: {
      duration: dur(SLIDE_ART_IN_MS),
      delay: dur(SLIDE_ART_DELAY_MS),
      ease: easeOut,
    },
  };
  const artOutTransition = { duration: dur(SLIDE_ART_OUT_MS), ease: easeIn };

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%", height: H, clipPath: "inset(0px 0px -3000px 0px)", visibility: dim ? "visible" : "hidden" }}>
      {/* decor: watermark + glow (full width, scaled to the page) */}
      <div style={{ position: "absolute", top: 0, left: artLeft, width: 1520, height: 981, transformOrigin: "0 0", transform: `scale(${sPage})` }}>
      <motion.div
        aria-hidden
        style={{ position: "absolute", inset: 0 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: step >= 4 ? 1 : 0 }}
        transition={{ duration: dur(800), ease: "linear" }}
      >
        {watermarkLetters.map((l, i) => (
          <motion.div
            key={i}
            style={{ position: "absolute" }}
            initial={false}
            animate={{ left: origin[0] + l[BG][0], top: origin[1] + l[BG][1] }}
            transition={{ duration: dur(800), ease: "linear" }}
          >
            <svg
              width={l.vw}
              height={l.vh}
              style={{ overflow: "visible", transform: `matrix(${l.m.join(",")},0,0)`, transformOrigin: "0 0", display: "block" }}
            >
              <path d={l.d} fill={l.fill ?? "#17222e"} fillOpacity={l.fo} fillRule={l.rule as "evenodd" | "nonzero"} />
            </svg>
          </motion.div>
        ))}
        {/* glow ellipse */}
        <motion.img
          src="/svg/gen/ellipse-glow.svg"
          alt="Orange stage glow behind the FirmExpo exhibition"
          draggable={false}
          style={{ position: "absolute", width: 794, height: 802, transformOrigin: "0 0" }}
          initial={{ left: -1383 + 2093.7, top: -1 + 566.4, scale: 20 / 794, opacity: 1 }}
          animate={
            step >= 5
              ? { left: 1082.9 - 120.5, top: 145.4 - 228, scale: 1, opacity: 1 }
              : step >= 4
                ? { left: 446.5 - 120.5, top: 364.4 - 228, scale: 1, opacity: 0 }
                : { left: -1383 + 2093.7, top: -1 + 566.4, scale: 20 / 794, opacity: 1 }
          }
          transition={{ duration: step >= 5 ? dur(1022) : dur(800), ease: step >= 5 ? gentle : "linear" }}
        />
      </motion.div>

      </div>
      {/* left: headlines */}
      <div style={{ position: "absolute", top: 0, left: artLeft, width: 1520, height: 981, transformOrigin: "0 0", transform: `scale(${sc})` }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide}
            style={{ position: "absolute", left: 30, top: 238 }}
            initial={inSlides ? { opacity: 0, y: 22 } : false}
            animate={{
              opacity: !inSlides && step < 7 ? 0 : 1,
              x: !inSlides && step < 7 ? -650 : 0,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -14,
              transition: { duration: dur(SLIDE_EXIT_MS), ease: easeIn },
            }}
            transition={
              inSlides
                ? { duration: dur(SLIDE_ENTER_MS), ease: easeOut }
                : { duration: dur(500), ease: easeOut }
            }
          >
            <ActiveHeadline />
          </motion.div>
        </AnimatePresence>
      </div>
      {/* right: illustrations */}
      <div style={{ position: "absolute", top: 0, left: artLeft + 1520 * (sPage - sc), width: 1520, height: 981, transformOrigin: "0 0", transform: `scale(${sc})` }}>
          {/* booth: pieces fly together */}
          <motion.svg
            width={1520}
            height={981}
            role="img"
            aria-label={SLIDE_LABELS[0]}
            style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
            initial={false}
            animate={{
              opacity: step >= 8 && (!inSlides || activeSlide === 0) ? 1 : 0,
              scale: step >= 8 && (!inSlides || activeSlide === 0) ? 1 : 0.985,
            }}
            transition={
              !inSlides
                ? { duration: dur(800), ease: easeOut }
                : activeSlide === 0
                  ? artInTransition
                  : artOutTransition
            }
          >
            {platformLeaves.map((p, i) => {
              const fly = step >= 8;
              const to = fly ? p.t : p.f;
              return (
                <motion.g
                  key={i}
                  initial={{ x: p.f[0], y: p.f[1], opacity: p.f[2] }}
                  animate={{ x: to[0], y: to[1], opacity: to[2] }}
                  transition={{ duration: dur(800), ease: easeOut }}
                  style={p.blend ? { mixBlendMode: p.blend as "multiply" } : undefined}
                >
                  <path
                    d={p.d}
                    fill={p.fill ?? "none"}
                    fillOpacity={p.fo}
                    fillRule={p.rule as "evenodd" | "nonzero"}
                    transform={`matrix(${p.m.join(" ")} 0 0)`}
                  />
                </motion.g>
              );
            })}
          </motion.svg>

          {SLIDES.slice(1).map((s, k) => {
            const active = inSlides && activeSlide === k + 1;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <motion.img
                key={s.src}
                src={s.src}
                alt={SLIDE_LABELS[k + 1]}
                draggable={false}
                style={{ position: "absolute", left: s.x, top: s.y, width: s.w, height: s.h }}
                initial={false}
                animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.985 }}
                transition={active ? artInTransition : artOutTransition}
              />
            );
          })}

      </div>
      {/* logo pieces (centred while assembling, then docked to the left) */}
      <div style={{ position: "absolute", top: 0, left: (W - 1520 * sc) / 2, width: 1520, height: 981, transformOrigin: "0 0", transform: `scale(${sc})` }}>
      <div aria-label="FirmExpo — your business on display" role="img" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {logoPieces.map((p, i) => (
          <motion.svg
            key={i}
            viewBox={`0 0 ${p.vw} ${p.vh}`}
            preserveAspectRatio="none"
            style={{ position: "absolute", overflow: "visible" }}
            initial={{ left: p.s0.x, top: p.s0.y, width: p.s0.w, height: p.s0.h }}
            animate={{ left: p[pose].x + (pose === "s3" ? logoShift : 0), top: p[pose].y, width: p[pose].w, height: p[pose].h }}
            transition={{ duration: dur(500), ease: easeIn }}
          >
            <path d={p.d} fill={p.fill ?? "#000"} fillOpacity={p.fo} fillRule={p.rule as "evenodd" | "nonzero"} />
          </motion.svg>
        ))}
      </div>
      </div>
    </div>
  );
}
