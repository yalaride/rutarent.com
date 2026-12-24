"use client";

import {
  CameraIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  Trash2Icon,
  UploadIcon,
  UserRoundIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

import LayoutWrapper from "@/components/layout/LayoutWrapper";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { AccountSidebar, AccountTabs } from "@/features/account/account-nav";
import { Link } from "@/i18n/navigation";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function initialsFromName(firstName: string, lastName: string) {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);
  return `${first}${last}`.toUpperCase();
}

export function ProfileScreen() {
  const t = useTranslations("Profile");
  const photoInputId = useId();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [visible, setVisible] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const displayName = `${firstName} ${lastName}`.trim();
  const initials = initialsFromName(firstName, lastName);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  function openPhotoPicker() {
    photoInputRef.current?.click();
  }

  function onPhotoSelected(file: File | undefined) {
    if (!file) return;
    const isAllowedType = file.type === "image/jpeg" || file.type === "image/png";
    if (!isAllowedType || file.size > MAX_PHOTO_BYTES) {
      setPhotoError(t("photoInvalid"));
      return;
    }
    setPhotoError("");
    setPhotoUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return URL.createObjectURL(file);
    });
  }

  function removePhoto() {
    setPhotoUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setPhotoError("");
    if (photoInputRef.current) photoInputRef.current.value = "";
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(t("profileSaved"));
  }

  function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError(t("passwordHint"));
      setPasswordMessage("");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t("passwordMismatch"));
      setPasswordMessage("");
      return;
    }
    setPasswordError("");
    setPasswordMessage(t("passwordUpdated"));
  }

  return (
    <div className="w-full flex-1 bg-background-primary font-sans text-text-primary">
      <LayoutWrapper className="pt-3 pb-8 sm:pb-10 lg:pb-12">
        <nav aria-label={t("breadcrumb")} className="text-body-small text-text-secondary">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-text-primary">
                {t("breadcrumbHome")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>{t("breadcrumbAccount")}</li>
            <li aria-hidden="true">/</li>
            <li className="text-text-primary">{t("breadcrumbProfile")}</li>
          </ol>
        </nav>

        <div className="mt-5 flex flex-col gap-2">
          <h1 className="text-[32px] leading-[1.16] font-semibold tracking-[-0.02em] text-text-primary sm:text-[40px]">
            {t("title")}
          </h1>
          <p className="text-body text-text-secondary">{t("subtitle")}</p>
        </div>

        <AccountTabs
          current="profile"
          label={t("title")}
          profileLabel={t("navProfile")}
          wishlistLabel={t("navWishlist")}
        />

        <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-8">
          <AccountSidebar
            current="profile"
            label={t("title")}
            profileLabel={t("navProfile")}
            wishlistLabel={t("navWishlist")}
          />

          <div className="flex min-w-0 flex-col gap-6">
            <form
              onSubmit={saveProfile}
              className="rounded-2xl border border-border-subtle bg-white p-5 shadow-small sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <UserRoundIcon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-body-large font-semibold text-text-primary">
                    {t("personalTitle")}
                  </h2>
                  <p className="mt-1 text-body-small text-text-secondary">
                    {t("personalBody")}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-border-subtle pt-8 sm:flex-row sm:items-center">
                <div className="relative size-24 shrink-0">
                  {photoUrl ? (
                    // Local preview of the selected file.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoUrl}
                      alt=""
                      className="size-24 rounded-full border border-border-subtle object-cover"
                    />
                  ) : (
                    <span className="flex size-24 items-center justify-center rounded-full border border-border-subtle bg-background-secondary text-[28px] font-semibold text-primary">
                      {initials || <UserRoundIcon className="size-8" aria-hidden />}
                    </span>
                  )}
                  {photoUrl ? null : (
                    <button
                      type="button"
                      onClick={openPhotoPicker}
                      className="absolute inset-e-0 bottom-0 flex size-8 items-center justify-center rounded-full border border-border-subtle bg-white text-primary shadow-xs"
                      aria-label={t("uploadPhoto")}
                    >
                      <CameraIcon className="size-4" aria-hidden />
                    </button>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-body-large font-semibold text-text-primary">
                    {displayName || t("emptyName")}
                  </p>
                  <p className="mt-1 text-body-small text-text-secondary">
                    {photoUrl ? t("photoHint") : t("noPhoto")}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant={photoUrl ? "outline-brand" : "default"}
                      size="sm"
                      className="h-10 px-4"
                      onClick={openPhotoPicker}
                    >
                      {photoUrl ? (
                        <CameraIcon className="size-4" aria-hidden />
                      ) : (
                        <UploadIcon className="size-4" aria-hidden />
                      )}
                      {photoUrl ? t("changePhoto") : t("uploadPhoto")}
                    </Button>
                    {photoUrl ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-10 px-4 text-danger hover:bg-danger/10 hover:text-danger"
                        onClick={removePhoto}
                      >
                        <Trash2Icon className="size-4" aria-hidden />
                        {t("remove")}
                      </Button>
                    ) : null}
                  </div>
                  {photoError ? (
                    <p className="mt-2 text-body-small text-danger">{photoError}</p>
                  ) : null}
                </div>
              </div>

              <input
                ref={photoInputRef}
                id={photoInputId}
                type="file"
                accept="image/jpeg,image/png"
                className="sr-only"
                onChange={(event) => onPhotoSelected(event.target.files?.[0])}
              />

              <div className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2">
                <InputField
                  id="first-name"
                  label={t("firstName")}
                  value={firstName}
                  autoComplete="given-name"
                  onChange={(event) => setFirstName(event.target.value)}
                />
                <InputField
                  id="last-name"
                  label={t("lastName")}
                  value={lastName}
                  autoComplete="family-name"
                  onChange={(event) => setLastName(event.target.value)}
                />
                <InputField
                  id="email"
                  label={t("email")}
                  type="email"
                  value={email}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                />
                <InputField
                  id="phone"
                  label={t("phone")}
                  type="tel"
                  value={phone}
                  autoComplete="tel"
                  onChange={(event) => setPhone(event.target.value)}
                />
              </div>

              <div className="mt-6 flex flex-col items-stretch gap-3 sm:items-end">
                {profileMessage ? (
                  <p className="text-body-small text-text-secondary">{profileMessage}</p>
                ) : null}
                <Button type="submit" className="h-11 px-5 sm:w-auto">
                  <CheckIcon className="size-4" aria-hidden />
                  {t("saveChanges")}
                </Button>
              </div>
            </form>

            <form
              onSubmit={updatePassword}
              className="rounded-2xl border border-border-subtle bg-white p-5 shadow-small sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LockIcon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-body-large font-semibold text-text-primary">
                    {t("securityTitle")}
                  </h2>
                  <p className="mt-1 text-body-small text-text-secondary">
                    {t("securityBody")}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-x-4 gap-y-6 border-t border-border-subtle pt-6 lg:grid-cols-3">
                <InputField
                  id="current-password"
                  label={t("currentPassword")}
                  type={visible.current ? "text" : "password"}
                  value={currentPassword}
                  autoComplete="current-password"
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  endAdornment={
                    <PasswordToggle
                      visible={visible.current}
                      showLabel={t("showPassword")}
                      hideLabel={t("hidePassword")}
                      onToggle={() =>
                        setVisible((current) => ({
                          ...current,
                          current: !current.current,
                        }))
                      }
                    />
                  }
                />
                <InputField
                  id="new-password"
                  label={t("newPassword")}
                  type={visible.next ? "text" : "password"}
                  value={newPassword}
                  autoComplete="new-password"
                  onChange={(event) => setNewPassword(event.target.value)}
                  endAdornment={
                    <PasswordToggle
                      visible={visible.next}
                      showLabel={t("showPassword")}
                      hideLabel={t("hidePassword")}
                      onToggle={() =>
                        setVisible((current) => ({ ...current, next: !current.next }))
                      }
                    />
                  }
                />
                <InputField
                  id="confirm-password"
                  label={t("confirmPassword")}
                  type={visible.confirm ? "text" : "password"}
                  value={confirmPassword}
                  autoComplete="new-password"
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  endAdornment={
                    <PasswordToggle
                      visible={visible.confirm}
                      showLabel={t("showPassword")}
                      hideLabel={t("hidePassword")}
                      onToggle={() =>
                        setVisible((current) => ({
                          ...current,
                          confirm: !current.confirm,
                        }))
                      }
                    />
                  }
                />
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body-small text-text-secondary">{t("passwordHint")}</p>
                <Button type="submit" className="h-11 px-5">
                  <LockIcon className="size-4" aria-hidden />
                  {t("updatePassword")}
                </Button>
              </div>
              {passwordError ? (
                <p className="mt-3 text-body-small text-danger">{passwordError}</p>
              ) : null}
              {passwordMessage ? (
                <p className="mt-3 text-body-small text-text-secondary">{passwordMessage}</p>
              ) : null}
            </form>
          </div>
        </div>
      </LayoutWrapper>
    </div>
  );
}

function PasswordToggle({
  visible,
  showLabel,
  hideLabel,
  onToggle,
}: {
  visible: boolean;
  showLabel: string;
  hideLabel: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="text-text-secondary"
      aria-label={visible ? hideLabel : showLabel}
    >
      {visible ? (
        <EyeOffIcon className="size-4" aria-hidden />
      ) : (
        <EyeIcon className="size-4" aria-hidden />
      )}
    </button>
  );
}
