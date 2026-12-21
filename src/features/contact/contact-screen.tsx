"use client";

import { Check, Mail, Phone } from "lucide-react";
import {
  useId,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactScreen() {
  const t = useTranslations("Contact");
  const footer = useTranslations("Footer");
  const formId = useId();
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "");
    const name = String(data.get("name") ?? "");
    const message = String(data.get("message") ?? "");
    if (name.trim().length < 2) {
      setError(t("nameShort"));
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError(t("emailInvalid"));
      return;
    }
    if (message.trim().length < 8) {
      setError(t("messageShort"));
      return;
    }
    setError("");
    setSent(true);
  }

  const email = footer("contactEmail");
  const phone = footer("contactPhone");

  return (
    <section className="w-full bg-background-primary">
      <LayoutWrapper className="pt-10 pb-12 sm:pt-14 lg:pt-18 lg:pb-16">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="flex w-full min-w-0 flex-col gap-8 lg:max-w-135">
            <div className="flex flex-col gap-4">
              <h1 className="text-[24px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[36px]">
                {t("title")}
              </h1>
              <p className="text-body leading-6 text-text-secondary">
                {t("body")}
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <ContactRow
                label={t("emailLabel")}
                href={`mailto:${email}`}
                icon={<Mail />}
              >
                {email}
              </ContactRow>
              <ContactRow
                label={t("phoneLabel")}
                href={`tel:${phone.replace(/\s/g, "")}`}
                icon={<Phone />}
              >
                {phone}
              </ContactRow>
            </div>
          </div>

          <div className="w-full rounded-(--radius-16) border border-border-default bg-background-primary p-5 sm:p-6 lg:max-w-140 lg:p-8">
            <h2 className="text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-text-primary">
              {t("formTitle")}
            </h2>

            {sent ? (
              <div className="mt-6 flex items-start gap-3">
                <Check
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden
                />
                <p className="text-body text-text-primary">{t("success")}</p>
              </div>
            ) : (
              <form
                onSubmit={submit}
                className="mt-5 flex flex-col gap-4"
                noValidate
              >
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
                  <Field
                    id={`${formId}-name`}
                    label={t("name")}
                    name="name"
                    required
                    autoComplete="name"
                    placeholder={t("namePlaceholder")}
                  />
                  <Field
                    id={`${formId}-email`}
                    label={t("email")}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                  />
                </div>

                <Field
                  id={`${formId}-phone`}
                  label={t("phone")}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t("phonePlaceholder")}
                />

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor={`${formId}-message`}
                    className="text-body-small font-medium text-text-primary"
                  >
                    {t("message")}
                  </Label>
                  <Textarea
                    id={`${formId}-message`}
                    name="message"
                    required
                    rows={4}
                    placeholder={t("messagePlaceholder")}
                    className="min-h-30 font-normal placeholder:font-normal"
                  />
                </div>

                {error ? (
                  <p className="text-body-small text-danger">{error}</p>
                ) : null}

                <Button
                  type="submit"
                  size="lg"
                  className="mt-1 w-full rounded-(--radius-999)"
                >
                  {t("submit")}
                </Button>
              </form>
            )}
          </div>
        </div>
      </LayoutWrapper>
    </section>
  );
}

function Field({
  id,
  label,
  ...props
}: {
  id: string;
  label: string;
} & ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-body-small font-medium text-text-primary">
        {label}
      </Label>
      <Input id={id} className="font-normal placeholder:font-normal" {...props} />
    </div>
  );
}

function ContactRow({
  label,
  href,
  icon,
  children,
}: {
  label: string;
  href: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-primary [&_svg]:size-6" aria-hidden>
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-body-small leading-none text-text-secondary">{label}</p>
        <a
          className="block truncate text-body font-medium leading-6 text-text-primary transition-colors hover:text-primary"
          href={href}
          dir="ltr"
        >
          {children}
        </a>
      </div>
    </div>
  );
}
