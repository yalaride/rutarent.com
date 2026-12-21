"use client";

import {
  useId,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { InputField } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  parseBusinessSignup,
  type BusinessSignupField,
  type BusinessSignupRequest,
} from "@/components/dealer-plans/business-signup";

export function BusinessSignupDialog() {
  const t = useTranslations("DealerPlans.hero.signup");
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [errorField, setErrorField] = useState<BusinessSignupField | null>(
    null,
  );
  const [ready, setReady] = useState<BusinessSignupRequest | null>(null);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [resent, setResent] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setErrorField(null);
      setReady(null);
      setWhatsappPhone("");
      setResent(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = parseBusinessSignup({
      firstName: String(data.get("firstName") ?? ""),
      lastName: String(data.get("lastName") ?? ""),
      companyName: String(data.get("companyName") ?? ""),
      whatsappPhone,
      email: String(data.get("email") ?? ""),
      acceptedTerms: data.get("acceptedTerms") === "on",
    });

    if (!parsed.ok) {
      setErrorField(parsed.field);
      setReady(null);
      document.getElementById(`${formId}-${parsed.field}`)?.focus();
      return;
    }

    setErrorField(null);
    setResent(false);
    setReady(parsed.value);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" className="mt-8">
          {t("button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[min(90dvh,760px)] overflow-y-auto p-6 sm:max-w-lg">
        {ready ? (
          <div className="flex flex-col gap-4 pe-8">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold text-text-primary">
                {t("verifyTitle")}
              </DialogTitle>
              <DialogDescription className="text-body text-text-secondary">
                {t("verifyBody")}
              </DialogDescription>
            </DialogHeader>
            <p className="text-body text-text-primary">
              {t.rich("verifySent", {
                email: ready.email,
                address: (chunks) => (
                  <span className="font-medium text-text-primary">{chunks}</span>
                ),
              })}
            </p>
            <p className="text-body text-text-secondary">
              {t("verifyMissing")}{" "}
              <button
                type="button"
                className="font-medium text-primary underline underline-offset-4"
                onClick={() => setResent(true)}
              >
                {t("verifyResend")}
              </button>
            </p>
            {resent ? (
              <p className="text-body-small text-text-primary" role="status">
                {t("verifyResent", { email: ready.email })}
              </p>
            ) : null}
          </div>
        ) : (
          <>
        <DialogHeader className="pe-8">
          <DialogTitle className="text-lg font-semibold text-text-primary">
            {t("title")}
          </DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
          <form
            onSubmit={submit}
            className="flex flex-col gap-5"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                id={`${formId}-firstName`}
                label={t("firstName")}
                name="firstName"
                autoComplete="given-name"
                required
                requiredMark
                aria-required
                placeholder={t("firstName")}
                aria-invalid={errorField === "firstName"}
              />
              <InputField
                id={`${formId}-lastName`}
                label={t("lastName")}
                name="lastName"
                autoComplete="family-name"
                required
                requiredMark
                aria-required
                placeholder={t("lastName")}
                aria-invalid={errorField === "lastName"}
              />
            </div>

            <InputField
              id={`${formId}-companyName`}
              label={t("companyName")}
              name="companyName"
              autoComplete="organization"
              placeholder={t("companyName")}
              aria-invalid={errorField === "companyName"}
            />

            <Field
              id={`${formId}-whatsappPhone`}
              label={t("whatsappPhone")}
              required
              invalid={errorField === "whatsappPhone"}
            >
              <PhoneInput
                id={`${formId}-whatsappPhone`}
                international
                defaultCountry="AE"
                countryCallingCodeEditable={false}
                limitMaxLength
                value={whatsappPhone || undefined}
                onChange={(value) => setWhatsappPhone(value ?? "")}
                placeholder={t("whatsappPlaceholder")}
                aria-invalid={errorField === "whatsappPhone"}
                className={`h-13 rounded-lg border bg-background-primary px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary [&_.PhoneInputCountry]:me-2 [&_.PhoneInputCountry]:mr-0 [&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:border-0 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:text-body [&_.PhoneInputInput]:font-medium [&_.PhoneInputInput]:text-text-primary [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:font-normal [&_.PhoneInputInput]:placeholder:text-text-disabled ${
                  errorField === "whatsappPhone"
                    ? "border-danger"
                    : "border-border-default hover:border-primary"
                }`}
                style={
                  {
                    "--PhoneInputCountryFlag-height": "16px",
                    "--PhoneInput-color--focus": "#0b7ad3",
                  } as CSSProperties
                }
                numberInputProps={{
                  id: `${formId}-whatsappPhone`,
                  name: "whatsappPhone",
                  autoComplete: "tel",
                  required: true,
                  "aria-required": true,
                }}
              />
            </Field>

            <InputField
              id={`${formId}-email`}
              label={t("email")}
              name="email"
              type="email"
              autoComplete="email"
              required
              requiredMark
              aria-required
              placeholder={t("emailPlaceholder")}
              aria-invalid={errorField === "email"}
            />

            <div className="flex items-start gap-3">
              <input
                id={`${formId}-acceptedTerms`}
                name="acceptedTerms"
                type="checkbox"
                required
                aria-required
                aria-invalid={errorField === "acceptedTerms"}
                className="mt-0.5 size-4 shrink-0 accent-primary"
              />
              <Label
                htmlFor={`${formId}-acceptedTerms`}
                className="text-body font-normal text-text-primary"
              >
                <span>
                  {t("terms")}
                  <RequiredMark />
                </span>
              </Label>
            </div>

            {errorField ? (
              <p className="text-body-small text-danger" role="alert">
                {t(errorKey(errorField))}
              </p>
            ) : null}

            <Button type="submit" className="w-full sm:w-auto">
              {t("button")}
            </Button>
          </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function errorKey(field: BusinessSignupField) {
  switch (field) {
    case "firstName":
      return "firstNameInvalid";
    case "lastName":
      return "lastNameInvalid";
    case "companyName":
      return "companyNameInvalid";
    case "whatsappPhone":
      return "whatsappInvalid";
    case "email":
      return "emailInvalid";
    case "acceptedTerms":
      return "termsRequired";
  }
}

function RequiredMark() {
  return (
    <span className="ms-0.5 text-danger" aria-hidden="true">
      *
    </span>
  );
}

function Field({
  id,
  label,
  required = false,
  invalid,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  invalid: boolean;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <Label
        htmlFor={id}
        className={`pointer-events-none absolute -top-2.5 inset-s-3 z-10 bg-background-primary px-1.5 text-caption font-medium ${
          invalid ? "text-danger" : "text-text-secondary"
        }`}
      >
        <span>
          {label}
          {required ? <RequiredMark /> : null}
        </span>
      </Label>
    </div>
  );
}
