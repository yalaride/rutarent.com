"use client";

import { HeartIcon, UserRoundIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";

type AccountNavProps = {
  current: "profile" | "wishlist";
  label: string;
  profileLabel: string;
  wishlistLabel: string;
};

export function AccountTabs({
  current,
  label,
  profileLabel,
  wishlistLabel,
}: AccountNavProps) {
  const profileActive = current === "profile";
  const wishlistActive = current === "wishlist";

  return (
    <nav
      className="mt-8 flex gap-6 border-b border-border-subtle lg:hidden"
      aria-label={label}
    >
      <Link
        href="/profile"
        className={`pb-3 text-body-small font-medium ${
          profileActive
            ? "border-b-2 border-primary text-primary"
            : "text-text-secondary"
        }`}
      >
        {profileLabel}
      </Link>
      <Link
        href="/wishlist"
        className={`pb-3 text-body-small font-medium ${
          wishlistActive
            ? "border-b-2 border-primary text-primary"
            : "text-text-secondary"
        }`}
      >
        {wishlistLabel}
      </Link>
    </nav>
  );
}

export function AccountSidebar({
  current,
  label,
  profileLabel,
  wishlistLabel,
}: AccountNavProps) {
  const profileActive = current === "profile";
  const wishlistActive = current === "wishlist";

  return (
    <aside className="hidden rounded-2xl border border-border-subtle bg-white p-2 shadow-small lg:block">
      <nav className="flex flex-col gap-1" aria-label={label}>
        <Link
          href="/profile"
          className={`flex h-11 items-center gap-2 rounded-xl px-3 text-body-small font-medium ${
            profileActive ? "bg-primary text-white" : "text-text-secondary"
          }`}
        >
          <UserRoundIcon className="size-4" aria-hidden />
          {profileLabel}
        </Link>
        <Link
          href="/wishlist"
          className={`flex h-11 items-center gap-2 rounded-xl px-3 text-body-small font-medium ${
            wishlistActive ? "bg-primary text-white" : "text-text-secondary"
          }`}
        >
          <HeartIcon className="size-4" aria-hidden />
          {wishlistLabel}
        </Link>
      </nav>
    </aside>
  );
}
