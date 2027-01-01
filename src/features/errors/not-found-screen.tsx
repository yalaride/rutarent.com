import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { HideListingNavLoader } from "@/features/catalog/hide-listing-nav-loader";
import { Link } from "@/i18n/navigation";

export async function NotFoundScreen() {
  const t = await getTranslations("Errors");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background-primary px-4 py-10 sm:px-8">
      <HideListingNavLoader />
      <div className="flex w-full max-w-240 flex-col items-center">
        <h1 className="text-center text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-balance text-text-primary sm:text-[40px] lg:text-(length:--text-h2) lg:leading-(--text-h2--line-height) lg:whitespace-nowrap">
          {t("notFoundTitle")}
        </h1>
        <Image
          src="/404.svg"
          alt=""
          width={562}
          height={422}
          priority
          className="mt-6 h-auto w-full max-w-140.5"
        />
        <p className="mt-6 w-full max-w-lg text-center text-(length:--text-body) leading-5.75 text-text-secondary">
          {t("notFoundBody")}
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/">{t("home")}</Link>
        </Button>
      </div>
    </main>
  );
}
