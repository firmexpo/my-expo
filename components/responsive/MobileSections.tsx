"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import Link from "next/link";
import FitBox from "@/components/FitBox";
import WhoCollage, { WhoCollageSize } from "@/components/generated/WhoCollage";
import DytCollage, { DytCollageSize } from "@/components/generated/DytCollage";
import WhyCollage, { WhyCollageSize } from "@/components/generated/WhyCollage";
import ExhibitorsCollage, { ExhibitorsCollageSize } from "@/components/generated/ExhibitorsCollage";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import { site } from "@/lib/site";

/* shared type scale (design: Laila, 8% tracking, 1.55 leading) */
const body = "text-[17px] leading-[1.6] tracking-[0.08em] sm:text-[19px] md:text-[20px]";
const h2 = "text-[26px] tracking-[0.08em] text-brand sm:text-[30px] md:text-[32px]";

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0, 0, 0.58, 1] }}
    >
      {children}
    </motion.div>
  );
}

const wrap = "mx-auto w-full max-w-[1024px] px-5 py-12 sm:px-8 sm:py-16 md:py-20";
const cols = "grid items-center gap-10 md:grid-cols-2 md:gap-12";

export function MobileWho() {
  return (
    <section id="about" className={wrap}>
      <div className={cols}>
        <Reveal>
          <h2 className={h2}>Who We Are</h2>
          <p className={`mt-6 sm:mt-8 ${body}`}>
            <span className="text-[1.5em] font-semibold">FirmExpo</span> is a digital exposition platform: one stage
            where companies present what they&apos;ve built, where they&apos;re headed, and what they stand for — to the
            people who should be watching.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto w-full max-w-[420px] md:max-w-[460px]">
          <FitBox {...WhoCollageSize}>
            <WhoCollage />
          </FitBox>
        </Reveal>
      </div>
    </section>
  );
}

export function MobileDyt() {
  return (
    <section className={wrap}>
      <div className={cols}>
        <Reveal className="order-2 mx-auto w-full max-w-[420px] md:order-1 md:max-w-[460px]">
          <FitBox {...DytCollageSize}>
            <DytCollage />
          </FitBox>
        </Reveal>
        <Reveal delay={0.1} className="order-1 md:order-2">
          <h2 className={h2}>Dont’t You Think</h2>
          <p className={`mt-6 sm:mt-8 ${body}`}>
            Most of what a company builds never reaches the people who&apos;d care about it. It sits in a press release,
            a slide deck, or a page nobody visits. Firm Expo gives that work an actual exhibition — a digital hall where
            a company&apos;s innovations, goals, and displays live in one place, built to be explored rather than
            announced once and forgotten.
          </p>
          <div className="relative mt-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/svg/dyt-quote.svg" alt="Quotation mark" aria-hidden width={31} height={26} className="absolute -top-5 left-6 z-10 sm:left-8" />
            <div className="flex overflow-hidden rounded-xl bg-white shadow-[0_10px_5px_rgba(236,116,10,0.2)]">
              <div className="w-[16px] shrink-0 bg-brand sm:w-[24px]" />
              <p className={`px-4 py-6 text-brand sm:px-6 sm:py-8 ${body}`}>A stage for companies to show their work</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function MobileWhy() {
  return (
    <section className={wrap}>
      <div className={cols}>
        <Reveal>
          <h2 className="text-[30px] font-bold leading-[1.4] tracking-[0.08em] text-brand sm:text-[38px] md:text-[40px]">
            Why we&apos;re building it
          </h2>
          <p className={`mt-6 sm:mt-8 ${body}`}>
            We think an exposition shouldn&apos;t require a plane ticket or a trade-show booth fee. Firm Expo is the
            digital version: open longer, reachable further, and free from the noise of a conference floor. Companies
            get a permanent, well-designed home for their story. Visitors get a place to see what&apos;s actually being
            built, not just what&apos;s being marketed.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/svg/why-dots.svg" alt="Orange decorative dots" aria-hidden width={225} height={88} className="mt-8 h-auto w-[150px] sm:w-[190px]" />
        </Reveal>
        <Reveal delay={0.1} className="mx-auto w-full max-w-[420px] md:max-w-[460px]">
          <FitBox {...WhyCollageSize}>
            <WhyCollage />
          </FitBox>
        </Reveal>
      </div>
    </section>
  );
}

const steps = [
  { icon: "/svg/icon-company.svg", title: "Tell us about your company", body: "Send a short note about what you'd want to exhibit — a product, a research effort, a roadmap, or all three." },
  { icon: "/svg/icon-stack.svg", title: "We build your floor", body: "Your dedicated space gets set up with your innovations, goals, and media, matched to your brand." },
  { icon: "/svg/icon-world.svg", title: "You go live", body: "Your exhibit joins the floor when Firm Expo opens, and you can keep it updated as your company moves forward." },
];

export function MobileExhibitors() {
  return (
    <section className={wrap}>
      <div className={cols}>
        <Reveal className="mx-auto w-full max-w-[420px] md:max-w-[460px]">
          <FitBox width={ExhibitorsCollageSize.width} height={780}>
            <ExhibitorsCollage />
          </FitBox>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h2 className={h2}>For exhibitors</h2>
            <h3 className="text-[20px] font-bold tracking-[0.08em] sm:text-[22px] md:text-[24px]">Bring your company to the floor</h3>
            <p className={body}>
              Whether you&apos;re shipping a new product, chasing a research goal, or just ready to show your work to
              people who care, Firm Expo gives your company a dedicated exhibit — not a listing, an actual space to walk
              through.
            </p>
          </div>

          <div aria-hidden className="border-y-[5px] border-brand py-2">
            <div className="flex items-center justify-center gap-5 sm:gap-10">
              {["lightbulb", "display", "goal"].map((n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={n} src={`/svg/icon-${n}.svg`} alt={`${n.charAt(0).toUpperCase()}${n.slice(1)} icon`} width={152} height={152} className="h-[72px] w-[72px] sm:h-[104px] sm:w-[104px] md:h-[100px] md:w-[100px]" />
              ))}
            </div>
          </div>

          <ol className="flex flex-col gap-6">
            {steps.map((s) => (
              <li key={s.title} className="flex items-start gap-4 sm:gap-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.icon} alt={`${s.title} icon`} aria-hidden width={36} height={36} className="mt-1 h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
                <div className="flex flex-col gap-2">
                  <h4 className="text-[19px] font-bold leading-snug tracking-[0.08em] sm:text-[22px] md:text-[24px]">{s.title}</h4>
                  <p className={body}>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

export function MobileFooter() {
  const socials = [
    { name: "LinkedIn", src: "/svg/icon-linkedin.svg", href: site.linkedin },
    { name: "Facebook", src: "/svg/icon-facebook.svg", href: site.facebook },
    { name: "Instagram", src: "/svg/icon-instagram.svg", href: site.instagram },
    { name: "X", src: "/svg/icon-x.svg", href: site.twitter },
  ];
  return (
    <footer id="contact-m" className="border-t-[9px] border-brand bg-navy text-white">
      <div className="mx-auto flex max-w-[1024px] flex-col gap-8 px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/svg/logo-footer.svg" alt="FirmExpo" width={330} height={74} className="h-auto w-[220px] sm:w-[280px]" />
          <a href="mailto:info@firmexpo.com" className="flex items-center gap-3 text-[18px] tracking-[0.08em] sm:text-[22px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/svg/icon-mail.svg" alt="Email icon" aria-hidden width={36} height={36} className="h-8 w-8" />
            info@firmexpo.com
          </a>
        </div>
        <ul className="flex items-center gap-5">
          {socials.map((s) => (
            <li key={s.name}>
              <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.name} aria-hidden width={36} height={36} className="h-9 w-9" />
              </a>
            </li>
          ))}
        </ul>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/svg/wordmark-footer.svg" alt="Your business on display" width={492} height={58} className="h-auto w-full max-w-[360px] self-center sm:max-w-[492px]" />
        <div className="flex flex-col items-center gap-3">
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[14px] tracking-[0.08em] text-white/80 sm:text-[15px]">
            <Link href="/summits" className="transition-colors hover:text-white">Summits</Link>
            <Link href="/launches" className="transition-colors hover:text-white">Launches</Link>
            <Link href="/events" className="transition-colors hover:text-white">Events</Link>
            <Link href="/carriers" className="transition-colors hover:text-white">Carriers</Link>
            <Link href="/shipping-quotes" className="transition-colors hover:text-white">Quotes</Link>
            <Link href="/dealerships" className="transition-colors hover:text-white">Dealerships</Link>
            <Link href="/about" className="transition-colors hover:text-white">About</Link>
            <Link href="/demo" className="transition-colors hover:text-white">Demo</Link>
            <a href={`mailto:${site.email}`} className="transition-colors hover:text-white">Contact</a>
          </nav>
          <p className="text-center text-[13px] leading-relaxed tracking-[0.08em] text-white/70 sm:text-[14px]">
            © 2026 FirmExpo. All rights reserved.
          </p>
          <CodeBoosterCredit />
        </div>
      </div>
    </footer>
  );
}
