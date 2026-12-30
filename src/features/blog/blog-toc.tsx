"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckIcon } from "lucide-react";

import type { BlogHeading } from "@/domain/sanity/blog";

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-current">
      <path d="M14 8.2h2.2l-.3 2.3H14V20h-2.6v-9.5H9.6V8.2h1.8V6.7c0-1.8 1-3.2 3.3-3.2H16v2.4h-1.1c-.7 0-.9.3-.9.9v1.4Z" />
    </svg>
  );
}

function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="1.8">
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="16.7" cy="7.3" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-current">
      <path d="M6.2 9h2.4v11H6.2V9Zm1.2-4.2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM10.2 9h2.3v1.5h.1c.4-.8 1.4-1.7 2.9-1.7 3.1 0 3.7 2 3.7 4.7V20h-2.4v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20h-2.4V9Z" />
    </svg>
  );
}

type BlogTocProps = {
  headings: BlogHeading[];
  title: string;
  shareLabel: string;
  copyLabel: string;
  copiedLabel: string;
};

export function BlogToc({
  headings,
  title,
  shareLabel,
  copyLabel,
  copiedLabel,
}: BlogTocProps) {
  const ids = useMemo(() => headings.map((heading) => heading.id), [headings]);
  const [activeId, setActiveId] = useState(ids[0] ?? "");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ids.length === 0) return;

    const update = () => {
      let current = ids[0] ?? "";
      for (const id of ids) {
        const node = document.getElementById(id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= 140) current = id;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
    };
  }, [ids]);

  async function share(network: "facebook" | "linkedin") {
    const url = encodeURIComponent(window.location.href);
    const href =
      network === "facebook"
        ? `https://www.facebook.com/sharer/sharer.php?u=${url}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    window.open(href, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-(--radius-16) border border-border-subtle bg-background-primary p-4">
      {headings.length > 0 ? (
        <>
          <p className="text-body-small font-medium text-text-primary">{title}</p>
          <ol className="mt-3 flex flex-col gap-2">
            {headings.map((heading) => {
              const active = heading.id === activeId;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className={
                      active
                        ? "block text-body-small font-medium text-primary"
                        : "block text-body-small text-text-secondary hover:text-text-primary"
                    }
                    aria-current={active ? "location" : undefined}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ol>
        </>
      ) : null}

      <div className={headings.length > 0 ? "mt-4 border-t border-border-subtle pt-4" : ""}>
        <p className="sr-only">{shareLabel}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Facebook"
            className="inline-flex size-8 items-center justify-center rounded-(--radius-8) bg-text-primary text-text-inverse hover:bg-primary"
            onClick={() => share("facebook")}
          >
            <FacebookMark />
          </button>
          <button
            type="button"
            aria-label={copied ? copiedLabel : copyLabel}
            className="inline-flex size-8 items-center justify-center rounded-(--radius-8) bg-text-primary text-text-inverse hover:bg-primary"
            onClick={copyLink}
          >
            {copied ? (
              <CheckIcon className="size-3.5" />
            ) : (
              <InstagramMark />
            )}
          </button>
          <button
            type="button"
            aria-label="LinkedIn"
            className="inline-flex size-8 items-center justify-center rounded-(--radius-8) bg-text-primary text-text-inverse hover:bg-primary"
            onClick={() => share("linkedin")}
          >
            <LinkedinMark />
          </button>
        </div>
      </div>
    </div>
  );
}
