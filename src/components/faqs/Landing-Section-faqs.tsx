import { getLocale, getTranslations } from "next-intl/server";

import { JsonLd } from "@/server/seo/JsonLd";
import { isLocale } from "@/domain/geo/locales";
import { faqJsonLd } from "@/server/seo/metadata";

import {
  LandingFaqAccordion,
  type FaqItem,
} from "./Landing-Section-faqs-client";

const FAQ_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6"] as const;

export type { FaqItem } from "./Landing-Section-faqs-client";

export default async function LandingFaqSection({
  items,
  title,
  subtitle,
  align,
  titleClassName,
  sectionClassName,
}: {
  items?: FaqItem[];
  title?: string;
  subtitle?: string | null;
  align?: "center" | "start";
  titleClassName?: string;
  sectionClassName?: string;
}) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Faq")]);
  const faqs: FaqItem[] =
    items && items.length > 0
      ? items
      : FAQ_KEYS.map((key) => ({
          id: key,
          question: t(`items.${key}.question`),
          answer: t(`items.${key}.answer`),
        }));

  return (
    <>
      <JsonLd data={faqJsonLd(faqs, isLocale(locale) ? locale : undefined)} />
      <LandingFaqAccordion
        items={faqs}
        title={title ?? t("title")}
        subtitle={subtitle === null ? undefined : (subtitle ?? t("subtitle"))}
        align={align}
        titleClassName={titleClassName}
        sectionClassName={sectionClassName}
      />
    </>
  );
}
