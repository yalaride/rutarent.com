"use client";

import { LogOutIcon, UserRoundIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HEADER_FG,
  HEADER_FG_HOVER,
} from "@/features/shell/header-tone";
import { Link } from "@/i18n/navigation";
import { homeForRole } from "@/lib/auth/config";
import { loadSession } from "@/lib/auth/session";
import { signOut } from "@/lib/auth/sign-out";
import { startSignIn } from "@/lib/auth/start";
import { accountRole, signedInUser, type SignedInUser } from "@/lib/auth/token";

export function HeaderAccount() {
  const t = useTranslations("Header");
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadSession().then((session) => {
      if (cancelled || !session) return;
      const leave = homeForRole(accountRole(session.accessToken));
      if (leave) {
        window.location.replace(leave);
        return;
      }
      setUser(signedInUser(session));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (user) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={`hidden border-none bg-transparent lg:inline-flex lg:h-9 lg:gap-2 lg:px-2 ${HEADER_FG} ${HEADER_FG_HOVER}`}
          >
            <UserRoundIcon className="size-6 shrink-0" aria-hidden />
            <span className="max-w-36 truncate whitespace-nowrap">
              {user.displayName || t("myProfile")}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem asChild>
            <Link href="/profile">{t("myProfile")}</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              setSigningOut(true);
              signOut();
            }}
          >
            <LogOutIcon aria-hidden />
            {signingOut ? t("signingOut") : t("signOut")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={`hidden border-none bg-transparent lg:inline-flex lg:h-9 lg:gap-2 lg:px-2 ${HEADER_FG} ${HEADER_FG_HOVER}`}
      onClick={() => {
        void startSignIn(`${window.location.pathname}${window.location.search}`);
      }}
    >
      <UserRoundIcon className="size-6 shrink-0" aria-hidden />
      <span className="whitespace-nowrap">{t("signIn")}</span>
    </Button>
  );
}
