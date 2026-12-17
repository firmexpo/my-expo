import Image from "next/image";

export default function DontYouThink() {
  return (
    <section className="mx-auto max-w-[1510px] px-[30px] py-16 lg:py-24">
      <div className="grid items-center gap-16 lg:grid-cols-[608px_1fr] lg:gap-[150px]">
        <div className="relative mx-auto h-[560px] w-full max-w-[520px] lg:h-[812px] lg:max-w-none">
          <Image
            src="/svg/dyt-shapes.svg"
            alt="Orange exhibition display shapes"
            aria-hidden
            width={371}
            height={648}
            className="absolute left-[20%] top-[18%] hidden h-auto w-[61%] lg:block"
          />
          <Image
            src="/images/dont-you-think-1.png"
            alt="Precision cutting tools"
            width={370}
            height={347}
            className="absolute left-[6%] top-[14%] h-auto w-[58%]"
          />
          <Image
            src="/images/dont-you-think-2.png"
            alt="Hard drive mechanism close-up"
            width={380}
            height={356}
            className="absolute left-[40%] top-[52%] h-auto w-[60%]"
          />
        </div>

        <div className="flex flex-col gap-12 lg:gap-20 lg:py-2">
          <h2 className="text-[28px] text-brand sm:text-[32px]">Dont’t You Think</h2>
          <p className="text-[20px] leading-[1.6] sm:text-[24px]">
            Most of what a company builds never reaches the people who&apos;d care about it. It sits in a press
            release, a slide deck, or a page nobody visits. Firm Expo gives that work an actual exhibition — a
            digital hall where a company&apos;s innovations, goals, and displays live in one place, built to be
            explored rather than announced once and forgotten.
          </p>
          <div className="relative">
            <Image
              src="/svg/dyt-quote.svg"
              alt="Quotation mark"
              aria-hidden
              width={31}
              height={26}
              className="absolute -top-5 left-8 z-10"
            />
            <div className="flex overflow-hidden rounded-xl bg-white shadow-card">
              <div className="w-[31px] shrink-0 bg-brand" />
              <p className="px-6 py-8 text-[20px] text-brand sm:text-[24px]">
                A stage for companies to show their work
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
