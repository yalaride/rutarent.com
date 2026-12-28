"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { finishSignIn } from "@/lib/auth/complete-sign-in";
import { startSignIn } from "@/lib/auth/start";

let exchangeStarted = false;

export function AuthCallback() {
  const t = useTranslations("Auth");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (exchangeStarted) return;
    exchangeStarted = true;
    finishSignIn()
      .then((result) => {
        if ("stay" in result) window.location.replace(result.stay);
      })
      .catch(() => {
        exchangeStarted = false;
        window.history.replaceState(null, "", window.location.pathname);
        setError(true);
      });
  }, []);

  if (!error) {
    return <main className="min-h-dvh bg-background-primary" aria-busy="true" />;
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background-primary px-6">
      <div className="grid max-w-sm justify-items-center gap-4 text-center">
        <p className="text-body text-text-secondary">{t("unableToSignIn")}</p>
        <Button
          type="button"
          onClick={() => {
            void startSignIn("/profile");
          }}
        >
          {t("retry")}
        </Button>
      </div>
    </main>
  );
}
