import Image from "next/image";
import { steps } from "@/lib/content";

export default function ForExhibitors() {
  return (
    <section id="exhibitors" className="mx-auto max-w-[1520px] px-[30px] py-16 lg:py-24">
      <div className="grid items-center gap-16 lg:grid-cols-[695px_1fr] lg:gap-6">
        <div className="relative mx-auto h-[500px] w-full max-w-[560px] sm:h-[700px] lg:h-[922px] lg:max-w-none">
          <div className="absolute left-[10%] top-[8%] h-[76%] w-[81%] rounded-[10px] bg-gradient-to-bl from-[#ff7d09] to-navy shadow-[0_4px_4px_#f2f2f7]" />
          <Image
            src="/images/exhibitors.png"
            alt="Automated factory floor with robotic arms"
            width={560}
            height={700}
            className="absolute left-[10%] top-[8%] h-[76%] w-[81%] rounded-[10px] object-cover"
          />
          <div className="absolute left-0 top-[14%] hidden h-[29%] w-[32%] rounded-[10px] bg-navy/15 backdrop-blur-[38px] sm:block" />
          <div className="absolute bottom-[14%] right-[2%] hidden h-[26%] w-[28%] rounded-[10px] bg-navy/15 backdrop-blur-[38px] sm:block" />
        </div>

        <div className="flex max-w-[746px] flex-col gap-10 lg:pb-5 lg:pr-[30px]">
          <div className="flex flex-col gap-6 py-2.5">
            <h2 className="text-[28px] text-brand sm:text-[32px]">For exhibitors</h2>
            <h3 className="text-[22px] font-bold sm:text-[24px]">Bring your company to the floor</h3>
            <p className="text-[20px] leading-[1.6] sm:text-[24px]">
              Whether you&apos;re shipping a new product, chasing a research goal, or just ready to show your work to
              people who care, Firm Expo gives your company a dedicated exhibit — not a listing, an actual space to
              walk through.
            </p>
          </div>

          <div aria-hidden className="flex flex-col gap-2.5">
            <div className="h-[5px] bg-brand" />
            <div className="flex items-center justify-center gap-6 sm:gap-[50px]">
              <Image src="/svg/icon-lightbulb.svg" alt="Lightbulb icon" width={152} height={152} className="h-24 w-24 sm:h-[152px] sm:w-[152px]" />
              <Image src="/svg/icon-display.svg" alt="Display screen icon" width={152} height={152} className="h-24 w-24 sm:h-[152px] sm:w-[152px]" />
              <Image src="/svg/icon-goal.svg" alt="Goal target icon" width={152} height={152} className="h-24 w-24 sm:h-[152px] sm:w-[152px]" />
            </div>
            <div className="h-[5px] bg-brand" />
          </div>

          <ol className="flex flex-col gap-8">
            {steps.map((s) => (
              <li key={s.title} className="flex items-start gap-[30px]">
                <Image src={s.icon} alt={`${s.title} icon`} aria-hidden width={36} height={36} className="mt-3 shrink-0" />
                <div className="flex flex-col gap-2.5">
                  <h4 className="text-[22px] font-bold leading-snug sm:text-[28px]">{s.title}</h4>
                  <p className="text-[18px] leading-[1.6] sm:text-[24px]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
