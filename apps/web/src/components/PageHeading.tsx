import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export interface Breadcrumb {
  label: string;
  href?: string;
}

export default function PageHeading({
  title,
  breadcrumbs,
}: {
  title: string;
  breadcrumbs: Breadcrumb[];
}) {
  return (
    <div className="mb-6">
      <nav aria-label="Breadcrumb" className="hidden sm:block">
        <ol className="flex items-center gap-1 text-xs text-emerald-200/70">
          {breadcrumbs.map((crumb, i) => {
            const last = i === breadcrumbs.length - 1;
            return (
              <li key={`${crumb.label}-${i}`} className="flex items-center gap-1">
                {crumb.href && !last ? (
                  <Link to={crumb.href} className="hover:text-white hover:underline">
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={last ? "text-emerald-100" : ""}
                  >
                    {crumb.label}
                  </span>
                )}
                {!last && <ChevronRight className="h-3 w-3 text-emerald-200/40" aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </nav>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">{title}</h1>
    </div>
  );
}