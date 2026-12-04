import Image from "next/image";

const SIZE_CLASSES = {
  xs: "h-8 w-[31px]",
  sm: "h-9 w-[35px] sm:h-10 sm:w-[39px]",
  hero: "h-auto w-[106px] sm:w-[118px] lg:w-[126px]",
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
      className={`inline-flex shrink-0 items-center justify-center ${
        size === "hero"
          ? "drop-shadow-[0_0_18px_rgba(242,204,101,0.38)]"
          : framed
            ? "drop-shadow-[0_2px_10px_rgba(214,173,96,0.28)]"
            : ""
      } ${className}`}
    >
      <Image
        src="/assets/images/tech-wizard-logo.png"
        alt="TECH WIZARD 2027 Official Logo"
        width={453}
        height={512}
        quality={95}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        sizes={
          size === "hero"
            ? "(max-width: 640px) 112px, 140px"
            : "(max-width: 640px) 64px, 96px"
        }
        className={`${SIZE_CLASSES[size]} object-contain select-none`}
      />
    </span>
  );
}
