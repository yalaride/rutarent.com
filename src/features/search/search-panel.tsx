"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  FAMOUS_SEARCHES,
  getFamousSearch,
} from "@/domain/catalog/famous-searches";
import type {
  SearchSuggestion,
  VehicleSearchQuery,
} from "@/domain/catalog/types";
import { catalogPath } from "@/domain/routing/rent-paths";
import { useRouter } from "@/i18n/navigation";

const popularSuggestions: SearchSuggestion[] = FAMOUS_SEARCHES.map((item) => ({
  kind: "famous",
  slug: item.slug,
  messageKey: item.messageKey,
}));

const VARIANT_STYLES = {
  hero: {
    form: "mx-auto w-full md:max-w-[561px] lg:max-w-[637px]",
    container:
      "relative flex h-[54px] w-full items-center justify-between gap-[var(--spacing-space-8)] rounded-[var(--radius-999)] border border-border-default bg-background-primary py-[var(--spacing-space-0)] ps-[var(--spacing-space-16)] pe-[5px] transition-all focus-within:border-border-default focus-within:bg-background-primary focus-within:shadow-spread md:border-white/50 md:bg-[#CFCFCF] md:focus-within:border-white md:focus-within:bg-white md:dark:border-white/15",
    icon: "pointer-events-none size-6 shrink-0 text-text-primary",
    input:
      "h-full min-w-0 flex-1 bg-transparent font-sans text-[length:var(--text-body)] font-medium leading-[var(--text-body--line-height)] tracking-normal text-text-primary placeholder:text-text-primary focus:outline-none",
  },
  toolbar: {
    form: "w-full shrink-0 lg:w-[406px] lg:max-w-[406px]",
    container:
      "relative flex h-[48px] w-full items-center gap-[var(--spacing-space-10)] rounded-[var(--radius-999)] border border-text-inverse/40 bg-transparent py-[var(--spacing-space-10)] pe-[var(--spacing-space-16)] ps-[var(--spacing-space-20)] transition-colors focus-within:border-text-inverse focus-within:bg-text-inverse/10",
    icon: "pointer-events-none size-5 shrink-0 text-text-inverse/70",
    input:
      "h-full min-w-0 flex-1 bg-transparent font-sans text-[16px] font-medium leading-[1.5] tracking-normal text-text-inverse placeholder:text-text-inverse/55 focus:outline-none",
  },
  compact: {
    form: "w-full shrink-0",
    container:
      "relative flex h-10 w-full items-center gap-[var(--spacing-space-10)] rounded-[var(--radius-999)] border border-text-inverse/40 bg-transparent py-[var(--spacing-space-8)] pe-[var(--spacing-space-16)] ps-[var(--spacing-space-16)] transition-colors focus-within:border-text-inverse focus-within:bg-text-inverse/10",
    icon: "pointer-events-none size-4 shrink-0 text-text-inverse/70",
    input:
      "h-full min-w-0 flex-1 bg-transparent font-sans text-[14px] font-medium leading-[1.5] tracking-normal text-text-inverse placeholder:text-text-inverse/55 focus:outline-none",
  },
} as const;

function buildBasePathUrl(
  basePath: string,
  nextQuery: Partial<VehicleSearchQuery>,
): string {
  const params = new URLSearchParams();
  if (nextQuery.q) params.set("q", nextQuery.q);
  if (nextQuery.make) params.set("make", nextQuery.make);
  if (nextQuery.model) params.set("model", nextQuery.model);
  if (nextQuery.bodyType) params.set("bodyType", nextQuery.bodyType);
  if (nextQuery.deposit) params.set("deposit", nextQuery.deposit);
  if (nextQuery.term) params.set("term", nextQuery.term);
  if (nextQuery.pickup) params.set("pickup", nextQuery.pickup);
  if (nextQuery.seats) params.set("seats", String(nextQuery.seats));
  if (nextQuery.sort && nextQuery.sort !== "recommended") {
    params.set("sort", nextQuery.sort);
  }
  if (nextQuery.page && nextQuery.page > 1) {
    params.set("page", String(nextQuery.page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function SearchPanel({
  country,
  city,
  initialQuery = "",
  variant = "hero",
  placeholder,
  currentQuery,
  basePath,
}: {
  country: string;
  city: string;
  initialQuery?: string;
  variant?: "hero" | "toolbar" | "compact";
  placeholder?: string;
  currentQuery?: Partial<VehicleSearchQuery>;
  basePath?: string;
}) {
  const t = useTranslations("Search");
  const bodyLabels = useTranslations("BodyTypes");
  const router = useRouter();
  const queryId = useId();

  const [query, setQuery] = useState(initialQuery);
  const [hasEdited, setHasEdited] = useState(false);
  const isFocusedRef = useRef(false);
  const [selectedQuery, setSelectedQuery] =
    useState<Partial<VehicleSearchQuery> | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);

  const trimmed = query.trim();
  const showingPopular = trimmed.length < 2;
  const isToolbar = variant === "toolbar" || variant === "compact";
  const styles = VARIANT_STYLES[variant];

  const resolvedPlaceholder =
    placeholder ??
    (isToolbar
      ? t.has("toolbarPlaceholder")
        ? t("toolbarPlaceholder")
        : "Describe the car you're looking for"
      : t("queryPlaceholder"));

  useEffect(() => {
    if (!hasEdited || trimmed.length < 2 || selectedQuery !== null) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ country, city, q: trimmed });
        const response = await fetch(`/api/v1/catalog/suggestions?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const body = (await response.json()) as {
          success: boolean;
          data?: SearchSuggestion[];
        };
        if (body.success && body.data) {
          setSuggestions(body.data);
          if (isFocusedRef.current) {
            setOpen(true);
          }
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }, 160);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [city, country, hasEdited, selectedQuery, trimmed]);

  function navigate(next: Partial<VehicleSearchQuery>) {
    setOpen(false);
    const merged =
      isToolbar && currentQuery ? { ...currentQuery, ...next, page: 1 } : next;

    router.push(
      basePath ? buildBasePathUrl(basePath, merged) : catalogPath(city, merged),
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedQuery) {
      navigate(selectedQuery);
      return;
    }
    if (isToolbar && !hasEdited && !currentQuery?.q) {
      navigate({});
      return;
    }
    navigate({ q: trimmed || undefined });
  }

  function suggestionQuery(
    suggestion: SearchSuggestion,
  ): Partial<VehicleSearchQuery> {
    if (suggestion.kind === "famous") {
      return getFamousSearch(suggestion.slug)?.query ?? {};
    }
    if (suggestion.kind === "bodyType") {
      return { bodyType: suggestion.slug };
    }
    if (suggestion.kind === "make") {
      return { make: suggestion.slug, model: undefined };
    }
    return { make: suggestion.makeSlug, model: suggestion.slug };
  }

  function applySuggestion(suggestion: SearchSuggestion) {
    const next = suggestionQuery(suggestion);
    setOpen(false);

    if (isToolbar) {
      setQuery("");
      setHasEdited(false);
      setSelectedQuery(null);
      navigate(next);
      return;
    }

    setQuery(suggestionLabel(suggestion));
    setSelectedQuery(next);
  }

  function suggestionLabel(suggestion: SearchSuggestion) {
    if (suggestion.kind === "famous") {
      return t(`famous.${suggestion.messageKey}`);
    }
    if (suggestion.kind === "bodyType") {
      return bodyLabels(suggestion.slug);
    }
    return suggestion.label;
  }

  const visible = showingPopular ? popularSuggestions : suggestions;

  return (
    <form role="search" onSubmit={onSubmit} className={styles.form}>
      <div
        className={styles.container}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            isFocusedRef.current = false;
            setOpen(false);
          }
        }}
      >
        <Search strokeWidth={2} className={styles.icon} />

        <input
          id={queryId}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHasEdited(true);
            setSelectedQuery(null);
            setOpen(true);
          }}
          onFocus={() => {
            isFocusedRef.current = true;
            if (showingPopular || suggestions.length > 0) {
              setOpen(true);
            }
          }}
          placeholder={resolvedPlaceholder}
          autoComplete="off"
          spellCheck={false}
          aria-label={t("query")}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${queryId}-suggestions`}
          aria-autocomplete="list"
          className={styles.input}
        />

        {isToolbar ? (
          query.length > 0 ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                setHasEdited(false);
                setSelectedQuery(null);
                setSuggestions([]);
                setOpen(false);
                if (initialQuery && currentQuery?.q) {
                  navigate({ q: undefined });
                }
              }}
              className="me-1.5 flex size-7 shrink-0 items-center justify-center rounded-(--radius-999) text-text-inverse/70 transition-colors hover:bg-text-inverse/10 hover:text-text-inverse"
            >
              <X className="size-3.5" />
            </button>
          ) : null
        ) : (
          <Button
            type="submit"
            aria-label={t("submit")}
            className="flex h-(--spacing-dim-44) w-(--spacing-dim-44) shrink-0 items-center justify-center rounded-(--radius-999) bg-primary p-0 text-primary-foreground shadow-sm transition-all hover:bg-primary/90 lg:w-auto lg:min-w-36.75 lg:gap-(--spacing-space-10) lg:px-(--spacing-space-24) lg:py-(--spacing-space-10)"
          >
            <span className="hidden whitespace-nowrap text-sm font-medium lg:inline">
              {t("submit")}
            </span>
            <ArrowRight className="size-5 lg:hidden rtl:rotate-180" />
          </Button>
        )}

        {open && visible.length > 0 ? (
          <ul
            id={`${queryId}-suggestions`}
            role="listbox"
            aria-label={showingPopular ? t("popular") : t("suggestions")}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-50 max-h-72 overflow-auto rounded-2xl border border-border-default bg-background-primary p-1.5 text-start shadow-large"
          >
            {visible.map((suggestion) => (
              <li key={`${suggestion.kind}-${suggestion.slug}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  className="flex w-full rounded-xl px-3.5 py-2.5 text-start text-sm text-text-primary transition-colors hover:bg-background-secondary"
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => applySuggestion(suggestion)}
                >
                  {suggestionLabel(suggestion)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </form>
  );
}
