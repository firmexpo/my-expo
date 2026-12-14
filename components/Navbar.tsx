import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/", label: "Home", active: true },
  { href: "#contact", label: "Contact", active: false },
];

export default function Navbar() {
  return (
    <header className="relative z-20 flex items-center gap-5 p-[30px]">
      <Link href="/" aria-label="FirmExpo home">
        <Image src="/svg/logo.svg" alt="FirmExpo — your business on display" width={139} height={78} priority />
      </Link>
      <nav aria-label="Primary" className="ml-6 flex items-center gap-8 sm:gap-[62px]">
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className={`px-[5px] pb-[10px] pt-[5px] text-[18px] font-medium leading-tight transition-colors sm:text-[20px] ${
              l.active
                ? "border-b-4 border-brand-soft"
                : "border-b-4 border-transparent hover:border-brand-soft/60"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
