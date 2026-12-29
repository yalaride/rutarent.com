"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Info, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { ShieldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { trackListingEvent } from "@/features/catalog/track-listing-event";

export type ContactModalMode = "call" | "whatsapp" | null;

export type ContactModalLabels = {
  callNow?: string;
  continueToWhatsapp?: string;
  close?: string;
  saferTransactionTitle?: string;
  saferTransactionTip1?: string;
  saferTransactionTip2?: string;
  saferTransactionTip3?: string;
};

export type ListingContactModalProps = {
  mode: ContactModalMode;
  onClose: () => void;
  supplierName: string;
  supplierLogo?: string | null;
  phoneHref: string;
  whatsappHref: string;
  hasWhatsappNumber?: boolean;
  listingId?: string;
  labels?: ContactModalLabels;
};

export function ListingContactModal({
  mode,
  onClose,
  supplierName,
  supplierLogo,
  phoneHref,
  whatsappHref,
  hasWhatsappNumber = true,
  listingId,
  labels,
}: ListingContactModalProps) {
  const t = useTranslations("Listings");
  const [mounted] = React.useState(true);

  // Lock page scroll & handle Escape while modal is open
  React.useEffect(() => {
    if (!mode) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mode, onClose]);

  if (!mounted || !mode) return null;

  const tf = (key: string, fallback: string) =>
    t.has(key) ? t(key) : fallback;

  const closeLabel = labels?.close ?? tf("close", "Close");
  const saferTitle =
    labels?.saferTransactionTitle ??
    tf("saferTransactionTitle", "Tips for a safer transaction:");
  const tip1 =
    labels?.saferTransactionTip1 ??
    tf("saferTransactionTip1", "Check the condition of the item");
  const tip2 =
    labels?.saferTransactionTip2 ??
    tf("saferTransactionTip2", "Meet the seller in person");
  const tip3 =
    labels?.saferTransactionTip3 ??
    tf("saferTransactionTip3", "Don’t wire money online");
  const callNowLabel = labels?.callNow ?? tf("callNow", "Call now");
  const continueWhatsappLabel =
    labels?.continueToWhatsapp ??
    tf("continueToWhatsapp", "Continue to WhatsApp");

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={supplierName}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden overscroll-none bg-black/60 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[420px] flex-col gap-5 rounded-[var(--radius-24)] bg-background-primary p-6 shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border-default bg-background-primary p-1">
              <div className="relative flex size-full items-center justify-center overflow-hidden rounded-full bg-background-secondary text-sm font-semibold text-text-primary">
                {supplierLogo ? (
                  <Image
                    src={supplierLogo}
                    alt={supplierName}
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                ) : (
                  <span>{supplierName.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
            </div>

            <div className="flex min-w-0 items-center gap-1.5">
              <p className="truncate text-[18px] font-semibold leading-tight text-text-primary">
                {supplierName}
              </p>
              <ShieldIcon className="size-5 shrink-0 text-primary" />
            </div>
          </div>

          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background-secondary hover:text-text-primary"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tips Box */}
        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#EBF5FF] p-4">
          <div className="flex items-center gap-2.5">
            <Info className="size-5 shrink-0 text-primary" />
            <p className="text-[15px] font-semibold text-text-primary">
              {saferTitle}
            </p>
          </div>

          <ul className="list-disc space-y-1.5 ps-8 text-[14px] font-normal leading-[1.5] text-text-secondary">
            <li>{tip1}</li>
            <li>{tip2}</li>
            <li>{tip3}</li>
          </ul>
        </div>

        {/* Action CTA */}
        {mode === "call" ? (
          <Button
            asChild
            variant="default"
            size="lg"
            className="w-full rounded-full px-4 no-underline"
          >
            <a
              href={phoneHref}
              onClick={() => {
                if (listingId) {
                  trackListingEvent("listing_conversion_click", listingId, {
                    surface: "detail",
                    action: "call",
                  });
                }
                onClose();
              }}
            >
              <Image
                unoptimized
                src="/icons/phone.svg"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className="size-5 shrink-0 brightness-0 invert"
              />
              <span>{callNowLabel}</span>
            </a>
          </Button>
        ) : (
          <Button
            asChild
            variant="whatsapp-solid"
            size="lg"
            className="w-full rounded-full px-4 no-underline"
          >
            <a
              href={whatsappHref}
              target={hasWhatsappNumber ? "_blank" : undefined}
              rel={hasWhatsappNumber ? "noopener noreferrer" : undefined}
              onClick={() => {
                if (listingId) {
                  trackListingEvent("listing_conversion_click", listingId, {
                    surface: "detail",
                    action: "whatsapp",
                  });
                }
                onClose();
              }}
            >
              <Image
                unoptimized
                src="/icons/whatsapp.svg"
                alt=""
                width={20}
                height={20}
                aria-hidden="true"
                className="size-5 shrink-0 brightness-0 invert"
              />
              <span>{continueWhatsappLabel}</span>
            </a>
          </Button>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function ListingContactActions({
  supplierName,
  supplierLogo,
  phoneHref,
  whatsappHref,
  hasWhatsappNumber,
  listingId,
  labels,
  className = "grid grid-cols-2 gap-[var(--spacing-space-12)]",
}: {
  supplierName: string;
  supplierLogo?: string | null;
  phoneHref: string;
  whatsappHref: string;
  hasWhatsappNumber?: boolean;
  listingId?: string;
  labels: ContactModalLabels & {
    call: string;
    whatsapp: string;
  };
  className?: string;
}) {
  const [activeModal, setActiveModal] = React.useState<ContactModalMode>(null);

  return (
    <>
      <div className={className}>
        <Button
          type="button"
          variant="default"
          size="lg"
          onClick={() => setActiveModal("call")}
          className="w-full rounded-full px-4"
        >
          <Image
            unoptimized
            src="/icons/phone.svg"
            alt=""
            width={20}
            height={20}
            aria-hidden="true"
            className="size-5 shrink-0 brightness-0 invert"
          />
          <span>{labels.call}</span>
        </Button>

        <Button
          type="button"
          variant="whatsapp-solid"
          size="lg"
          onClick={() => setActiveModal("whatsapp")}
          className="w-full rounded-full px-4"
        >
          <Image
            unoptimized
            src="/icons/whatsapp.svg"
            alt=""
            width={20}
            height={20}
            aria-hidden="true"
            className="size-5 shrink-0 brightness-0 invert"
          />
          <span>{labels.whatsapp}</span>
        </Button>
      </div>

      <ListingContactModal
        mode={activeModal}
        onClose={() => setActiveModal(null)}
        supplierName={supplierName}
        supplierLogo={supplierLogo}
        phoneHref={phoneHref}
        whatsappHref={whatsappHref}
        hasWhatsappNumber={hasWhatsappNumber}
        listingId={listingId}
        labels={labels}
      />
    </>
  );
}
