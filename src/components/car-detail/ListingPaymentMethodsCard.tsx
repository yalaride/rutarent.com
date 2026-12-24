import Image from "next/image";

import {
  resolvePaymentModeKeys,
  type PaymentModeKey,
} from "./payment-mode-keys";

const PAYMENT_MODE_ICONS: Record<PaymentModeKey, string> = {
  crypto: "/payment-modes/bit.png",
  cash: "/payment-modes/cash.png",
  credit: "/payment-modes/credit.png",
  debit: "/payment-modes/debit.png",
};

const DISPLAY_ORDER: PaymentModeKey[] = ["credit", "debit", "cash", "crypto"];

export type ListingPaymentMethodCopy = {
  title: string;
  description: string;
};

export function ListingPaymentMethodsCard({
  title,
  subtitle,
  paymentModes = [],
  methods,
  depositsTitle,
  depositsPreferred,
  depositsRefunds,
}: {
  title: string;
  subtitle: string;
  paymentModes?: string[];
  methods: Record<PaymentModeKey, ListingPaymentMethodCopy>;
  depositsTitle: string;
  depositsPreferred: string;
  depositsRefunds: string;
}) {
  const resolvedPaymentModes = resolvePaymentModeKeys(paymentModes);
  const modes = DISPLAY_ORDER.filter((key) =>
    resolvedPaymentModes.includes(key),
  );

  if (modes.length === 0) {
    return null;
  }

  const lastRowStart =
    modes.length <= 2
      ? 0
      : modes.length - (modes.length % 2 === 0 ? 2 : 1);

  return (
    <section className="flex flex-col gap-5 rounded-(--radius-24) border border-border-default bg-background-primary p-4 sm:gap-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-[20px] font-semibold leading-[1.26] tracking-[-0.02em] text-text-primary sm:text-[24px]">
          {title}
        </h2>
        <p className="text-[14px] font-normal leading-normal text-text-secondary sm:text-[15px]">
          {subtitle}
        </p>
      </div>

      <ul className="grid grid-cols-1 overflow-hidden rounded-(--radius-16) border border-border-default sm:grid-cols-2">
        {modes.map((modeKey, index) => {
          const modeText = methods[modeKey];
          const isLeftColumn = index % 2 === 0;
          const hasRightNeighbor = isLeftColumn && index + 1 < modes.length;
          const showBottomMobile = index < modes.length - 1;
          const showBottomDesktop = index < lastRowStart;

          return (
            <li
              key={modeKey}
              className={[
                "flex items-start gap-3 p-4 sm:gap-3.5 sm:p-5",
                showBottomMobile ? "border-b border-border-subtle" : "",
                showBottomDesktop
                  ? "sm:border-b sm:border-border-subtle"
                  : "sm:border-b-0",
                hasRightNeighbor
                  ? "sm:border-e sm:border-border-subtle"
                  : "sm:border-e-0",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="relative mt-0.5 size-7 shrink-0 sm:size-8">
                <Image
                  src={PAYMENT_MODE_ICONS[modeKey]}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-contain"
                />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[15px] font-medium leading-[1.35] text-text-primary sm:text-[16px]">
                  {modeText.title}
                </p>
                <p className="text-[13px] font-normal leading-[1.45] text-text-secondary sm:text-[14px]">
                  {modeText.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col gap-2 rounded-(--radius-16) bg-background-secondary p-4 sm:gap-3 sm:p-5">
        <h3 className="text-[15px] font-semibold leading-[1.35] text-text-primary sm:text-[16px]">
          {depositsTitle}
        </h3>
        <p className="text-[13px] font-normal leading-normal text-text-secondary sm:text-[14px]">
          {depositsPreferred}
        </p>
        <p className="text-[13px] font-normal leading-normal text-text-secondary sm:text-[14px]">
          {depositsRefunds}
        </p>
      </div>
    </section>
  );
}
