import Image from "next/image";

export default function WhoWeAre() {
  return (
    <section id="who-we-are" className="relative mx-auto max-w-[1520px] overflow-hidden px-[30px] py-20 lg:py-[120px]">
      <div className="grid items-center gap-16 lg:grid-cols-[1fr_691px]">
        <div className="lg:pl-[246px] lg:pr-6">
          <h2 className="text-[32px] text-brand">Who We Are</h2>
          <p className="mt-10 text-[20px] leading-[1.6] sm:text-[24px] lg:max-w-[663px]">
            FirmExpo is a digital exposition platform: one stage where companies present what they&apos;ve built,
            where they&apos;re headed, and what they stand for — to the people who should be watching.
          </p>
        </div>

        <div className="relative mx-auto h-[640px] w-full max-w-[691px] sm:h-[900px] lg:h-[995px]">
          <Image
            src="/images/who-we-are-1.png"
            alt="Engineer operating a machine on a factory floor"
            width={692}
            height={764}
            className="absolute left-0 top-0 h-auto w-[85%] rounded-[20px] object-cover shadow-xl"
          />
          <Image
            src="/images/who-we-are-2.png"
            alt="Technician and manager inspecting a part together"
            width={692}
            height={527}
            className="absolute bottom-0 right-0 h-auto w-[85%] rounded-[20px] border-8 border-white object-cover shadow-xl"
          />
        </div>
      </div>
    </section>
  );
}
