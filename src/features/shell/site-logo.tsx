import Image from "next/image";

import { cn } from "@/lib/utils";

const LOGO_SIZE =
  "h-auto w-[clamp(132px,calc(132px+(100vw-375px)*40/649),172px)] max-w-none";

const DARK_LOGO =
  "hidden md:group-data-[transparent=true]:block md:group-data-[transparent=true]:in-data-[mega-menu-open=true]:hidden group-data-[hero-tone=dark]:block group-data-[hero-tone=dark]:in-data-[mega-menu-open=true]:hidden";

const LIGHT_LOGO =
  "block md:group-data-[transparent=true]:hidden md:group-data-[transparent=true]:in-data-[mega-menu-open=true]:block group-data-[hero-tone=dark]:hidden group-data-[hero-tone=dark]:in-data-[mega-menu-open=true]:block";

type SiteLogoProps = {
  variant?: "header" | "light";
  className?: string;
};

export function SiteLogo({ variant = "header", className }: SiteLogoProps) {
  if (variant === "light") {
    return (
      <Image
        src="/brand/logo-on-light.svg"
        alt=""
        width={800}
        height={129}
        unoptimized
        className={cn(LOGO_SIZE, className)}
      />
    );
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src="/brand/logo-on-dark.svg"
        alt=""
        width={800}
        height={129}
        unoptimized
        priority
        className={cn(LOGO_SIZE, DARK_LOGO)}
      />
      <Image
        src="/brand/logo-on-light.svg"
        alt=""
        width={800}
        height={129}
        unoptimized
        className={cn(LOGO_SIZE, LIGHT_LOGO)}
      />
    </span>
  );
}
