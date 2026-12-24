export type PaymentModeKey = "crypto" | "cash" | "credit" | "debit";

export function normalizePaymentModeKey(value: string): PaymentModeKey | null {
  const normalized = value.trim().toLowerCase();

  // Check debit before credit (and before the broad "bit" crypto check),
  // because "debit" / "débito" / "débit" all contain the substring "bit".
  if (
    normalized.includes("debit") ||
    normalized.includes("débit") ||
    normalized.includes("débito") ||
    normalized.includes("خصم")
  ) {
    return "debit";
  }
  if (
    normalized.includes("credit") ||
    normalized.includes("crédit") ||
    normalized.includes("crédito") ||
    normalized.includes("ائتمان")
  ) {
    return "credit";
  }
  if (
    normalized.includes("crypto") ||
    normalized.includes("cripto") ||
    normalized.includes("btc") ||
    normalized.includes("bitcoin") ||
    normalized.includes("كريبتو") ||
    normalized.includes("عملات رقمية") ||
    normalized.includes("عملة رقمية") ||
    normalized.includes("بيتكوين") ||
    // "bit" last and only when it's not part of debit (already handled above)
    /\bbit\b/.test(normalized)
  ) {
    return "crypto";
  }
  // Cash / equivalents across supported languages
  if (
    normalized.includes("cash") ||
    normalized.includes("espèces") ||
    normalized.includes("especes") ||
    normalized.includes("efectivo") ||
    normalized.includes("dinheiro") ||
    normalized.includes("نقد")
  ) {
    return "cash";
  }
  return null;
}

export function resolvePaymentModeKeys(
  paymentModes: string[],
): PaymentModeKey[] {
  const keys: PaymentModeKey[] = [];
  for (const mode of paymentModes) {
    const key = normalizePaymentModeKey(mode);
    if (key && !keys.includes(key)) {
      keys.push(key);
    }
  }
  return keys;
}
