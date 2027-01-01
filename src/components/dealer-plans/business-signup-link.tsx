"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { startDealerSignup } from "@/lib/auth/start";

export function BusinessSignupLink() {
  const t = useTranslations("DealerPlans");

  return (
    <Button
      type="button"
      className="mt-8"
      onClick={() => {
        void startDealerSignup(`${window.location.pathname}${window.location.search}`);
      }}
    >
      {t("hero.signup.button")}
    </Button>
  );
}
