import Image from "next/image";
import CodeBoosterCredit from "@/components/CodeBoosterCredit";
import { site } from "@/lib/site";

const socials = [
  { name: "LinkedIn", src: "/svg/icon-linkedin.svg", href: site.linkedin },
  { name: "Facebook", src: "/svg/icon-facebook.svg", href: site.facebook },
  { name: "Instagram", src: "/svg/icon-instagram.svg", href: site.instagram },
  { name: "X", src: "/svg/icon-x.svg", href: site.twitter },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-navy text-white">
      <div className="mx-auto flex max-w-[1520px] flex-col gap-10 px-[30px] py-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <Image src="/svg/logo-footer.svg" alt="FirmExpo" width={330} height={74} />
          <a href="mailto:info@firmexpo.com" className="flex items-center gap-[10px] text-[20px] tracking-[0.08em] sm:text-[24px]">
            <Image src="/svg/icon-mail.svg" alt="Email icon" aria-hidden width={36} height={36} />
            info@firmexpo.com
          </a>
        </div>

        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-10">
          <hr className="hidden h-px flex-1 border-0 bg-white sm:block" />
          <ul className="flex items-center gap-5">
            {socials.map((s) => (
              <li key={s.name}>
                <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer">
                  <Image src={s.src} alt={s.name} aria-hidden width={36} height={36} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Image src="/svg/wordmark-footer.svg" alt="Your business on display" width={492} height={58} className="h-auto w-full max-w-[492px]" />
        <p className="text-center text-[14px] tracking-[0.08em] text-white/70">
          © 2026 FirmExpo. All rights reserved.
        </p>
        <div className="flex justify-center">
          <CodeBoosterCredit />
        </div>
      </div>
    </footer>
  );
}
