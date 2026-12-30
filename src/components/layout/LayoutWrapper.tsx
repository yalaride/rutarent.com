import React from "react";
import { clsx, type ClassValue } from "clsx";

function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const SITE_CONTAINER_CLASS =
  "w-full xl:max-w-[1280px] 2xl:max-w-[1440px] max-w-[1440px] mx-auto px-4 sm:px-8";

const LANDING_CONTAINER_CLASS =
  "w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-20";

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: "site" | "landing";
}

export default function LayoutWrapper({
  children,
  className,
  variant = "site",
  ...props
}: Props) {
  return (
    <div
      className={cn(
        variant === "landing" ? LANDING_CONTAINER_CLASS : SITE_CONTAINER_CLASS,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
