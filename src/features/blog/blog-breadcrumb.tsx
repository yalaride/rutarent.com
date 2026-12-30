import { Link } from "@/i18n/navigation";

type Crumb = {
  href?: string;
  label: string;
};

export function BlogBreadcrumb({
  label,
  items,
}: {
  label: string;
  items: Crumb[];
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-1.5 text-body-small text-text-secondary">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          const className = last
            ? "font-medium text-primary"
            : "hover:text-text-primary";

          return (
            <li
              key={`${item.label}-${index}`}
              className="inline-flex items-center gap-1.5"
            >
              {index > 0 ? (
                <span aria-hidden="true" className="text-text-secondary">
                  /
                </span>
              ) : null}
              {item.href ? (
                <Link href={item.href} className={className}>
                  {item.label}
                </Link>
              ) : (
                <span className={className}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
