import Image from "next/image";

const SIZE_CLASSES = {
  xs: "h-8 w-[31px]",
  sm: "h-9 w-[35px] sm:h-10 sm:w-[39px]",
  hero: "h-10 w-[39px] sm:h-12 sm:w-[47px]",
  md: "h-11 w-[43px]",
  lg: "h-12 w-[47px] sm:h-14 sm:w-[55px]",
  xl: "h-14 w-[55px] sm:h-16 sm:w-[62px]",
} as const;

export function TechWizardLogo({
  size = "md",
  eager = false,
  framed = true,
  className = "",
}: {
  size?: keyof typeof SIZE_CLASSES;
  eager?: boolean;
  framed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${
        framed
          ? "rounded-xl border border-[#D6AD60]/35 bg-[#130808] p-[2px] shadow-[0_2px_10px_rgba(0,0,0,0.42)]"
          : "rounded-lg bg-[#130808]"
      } ${className}`}
    >
      <Image
        src="/assets/images/tech-wizard-logo.png"
        alt="TECH WIZARD 2027 Official Logo"
        width={207}
        height={212}
        quality={95}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        sizes="(max-width: 640px) 64px, 96px"
        className={`${SIZE_CLASSES[size]} rounded-[9px] object-contain select-none`}
      />
    </span>
  );
}
