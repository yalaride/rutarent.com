import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { dealerSignInUrl } from "@/lib/auth/config";
import { SITE_ORG } from "@/lib/config/site";

const FOOTER_HEIGHT = "h-[1038px] sm:h-[716px] lg:h-[660px]";
const WORDMARK_HEIGHT =
  "h-[clamp(62px,18vw+10px,122px)] sm:h-[clamp(150px,13vw+67px,200px)] lg:h-[clamp(222px,10vw+120px,300px)]";

const COLUMN_TITLE =
  "text-[length:var(--text-body-large)] font-semibold leading-[1.26] text-text-inverse tracking-[-0.02em]";
const COLUMN_LIST =
  "flex flex-col gap-[var(--spacing-space-8)] text-[length:var(--text-body)] font-medium leading-[1.5] text-text-secondary";

const SOCIALS = [
  {
    src: "/footer/facebook.svg",
    href: SITE_ORG.sameAs.facebook,
    labelKey: "socialFacebook" as const,
  },
  {
    src: "/footer/linkedin.svg",
    href: undefined,
    labelKey: "socialLinkedin" as const,
  },
  {
    src: "/footer/instagram.svg",
    href: SITE_ORG.sameAs.instagram,
    labelKey: "socialInstagram" as const,
  },
] as const;

type FooterItem = {
  label: string;
  href?: string;
};

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const supportEmail = t.has("contactEmail")
    ? t("contactEmail")
    : SITE_ORG.email;
  const supportPhone = t.has("contactPhone")
    ? t("contactPhone")
    : SITE_ORG.telephone;

  const columns: { key: string; title: string; items: FooterItem[] }[] = [
    {
      key: "resources",
      title: t("resourcesTitle"),
      items: [
        { label: t("usedCarsDubai") },
        { label: t("newCarsDubai") },
        { label: t("sellMyCar") },
        { label: t("dealerDirectory") },
        { label: t("carBuyingGuide") },
      ],
    },
    {
      key: "company",
      title: t("companyTitle"),
      items: [
        { label: t("aboutUs"), href: "/about-us" },
        { label: t("contactUs"), href: "/contact" },
        { label: t("blog"), href: "/blog" },
        { label: t("joinAsDealer"), href: "/list-your-rental" },
        { label: t("dealerLogin"), href: dealerSignInUrl() },
      ],
    },
    {
      key: "legal",
      title: t("legalTitle"),
      items: [
        { label: t("privacyPolicy"), href: "/privacy-policy" },
        { label: t("termsConditions") },
        { label: t("cookiePolicy") },
      ],
    },
  ];

  const payments = [
    { src: "/footer/payment-visa.webp", alt: t("paymentVisa") },
    { src: "/footer/payment-mastercard.webp", alt: t("paymentMastercard") },
    { src: "/footer/payment-unionpay.webp", alt: t("paymentUnionPay") },
  ] as const;

  return (
    <footer
      className={`mt-16 overflow-hidden bg-background-section pt-(--spacing-space-40) lg:pt-15 ${FOOTER_HEIGHT}`}
    >
      <LayoutWrapper className="flex h-full flex-col">
        <div className="flex flex-1 flex-col gap-(--spacing-space-40) lg:gap-15">
          <div className="grid grid-cols-1 gap-(--spacing-space-40) sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
            {columns.map((column) => (
              <div
                key={column.key}
                className="flex min-w-0 flex-col gap-(--spacing-space-12)"
              >
                <h2 className={COLUMN_TITLE}>{column.title}</h2>
                <ul className={COLUMN_LIST}>
                  {column.items.map((item) => (
                    <li key={item.label}>
                      {item.href ? (
                        <Link
                          href={item.href}
                          prefetch={false}
                          className="transition-colors hover:text-text-inverse"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        item.label
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="flex min-w-0 flex-col gap-(--spacing-space-12)">
              <h2 className={COLUMN_TITLE}>{t("supportTitle")}</h2>
              <ul className={COLUMN_LIST}>
                <li dir="ltr">{supportEmail}</li>
                <li dir="ltr" className="whitespace-nowrap">
                  {supportPhone}
                </li>
              </ul>
              <ul
                className="flex gap-(--spacing-space-12)"
                aria-label={t("socialLabel")}
              >
                {SOCIALS.map((social) => {
                  const icon = (
                    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG icons
                    <img
                      src={social.src}
                      alt={t(social.labelKey)}
                      width={32}
                      height={32}
                      loading="lazy"
                      decoding="async"
                      className="size-8"
                    />
                  );

                  return (
                    <li key={social.src}>
                      {social.href ? (
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex size-8 items-center justify-center"
                        >
                          {icon}
                        </a>
                      ) : (
                        <span className="inline-flex size-8 items-center justify-center">
                          {icon}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-(--spacing-space-20) sm:flex-row sm:items-center sm:justify-between">
            <p className="text-(length:--text-body) font-medium leading-normal text-text-secondary">
              {t("copyright")}
            </p>
            <ul
              className="flex items-center gap-(--spacing-space-8)"
              aria-label={t("paymentsLabel")}
            >
              {payments.map((payment) => (
                <li
                  key={payment.src}
                  className="h-9 w-17.5 shrink-0 overflow-hidden rounded-[6px] border border-text-secondary/60"
                >
                  <Image
                    src={payment.src}
                    alt={payment.alt}
                    width={70}
                    height={36}
                    sizes="70px"
                    className="h-full w-full object-cover"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div aria-hidden dir="ltr" className="mt-auto w-full shrink-0">
          <svg
            viewBox="0 0 1000 300"
            className={`block w-full ${WORDMARK_HEIGHT}`}
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="footer-wordmark-fade"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--ds-text-inverse)"
                  stopOpacity="0.16"
                />
                <stop
                  offset="100%"
                  stopColor="var(--ds-text-inverse)"
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>
            <text
              x="0"
              y="300"
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#footer-wordmark-fade)"
              className="font-sans"
              style={{
                fontSize: 300,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              RutaRent
            </text>
          </svg>
        </div>
      </LayoutWrapper>
    </footer>
  );
}
