import Image from "next/image";

export default function WhyWeBuild() {
  return (
    <section className="mx-auto max-w-[1510px] px-[30px] py-16 lg:py-24">
      <div className="grid items-center gap-16 lg:grid-cols-[664px_1fr] lg:gap-[120px]">
        <div className="flex flex-col gap-12 lg:gap-20">
          <h2 className="text-[34px] font-bold leading-[1.5] text-brand sm:text-[48px]">Why we&apos;re building it</h2>
          <p className="text-[20px] leading-[1.6] sm:text-[24px]">
            We think an exposition shouldn&apos;t require a plane ticket or a trade-show booth fee. Firm Expo is the
            digital version: open longer, reachable further, and free from the noise of a conference floor. Companies
            get a permanent, well-designed home for their story. Visitors get a place to see what&apos;s actually
            being built, not just what&apos;s being marketed.
          </p>
          <Image src="/svg/why-dots.svg" alt="Orange decorative dots" aria-hidden width={225} height={88} />
          <Image
            src="/svg/why-lines.svg"
            alt="Orange decorative lines"
            aria-hidden
            width={635}
            height={297}
            className="h-auto w-full max-w-[635px]"
          />
        </div>

        <div className="relative mx-auto h-[620px] w-full max-w-[614px] sm:h-[742px]">
          <Image
            src="/svg/why-illustration.svg"
            alt="Industrial exhibition illustration"
            aria-hidden
            width={614}
            height={558}
            className="absolute right-0 top-0 hidden h-auto w-[90%] sm:block"
          />
          <div className="absolute bottom-[8%] right-0 h-[65%] w-[76%] rounded-t-[220px] bg-brand" />
          <Image
            src="/images/why-building.png"
            alt="Optical diagnostic equipment in a clinic room"
            width={467}
            height={483}
            className="absolute bottom-[14%] left-[11%] h-auto w-[76%] object-cover"
          />
          <div className="absolute -left-2 bottom-[4%] flex h-[94px] w-[219px] flex-col justify-center rounded-l-[50px] bg-white pl-3 shadow-card">
            <p className="text-[24px] font-bold leading-[37px]">Your Business</p>
            <p className="text-[24px] font-bold leading-[37px]">On Display</p>
          </div>
        </div>
      </div>
    </section>
  );
}
