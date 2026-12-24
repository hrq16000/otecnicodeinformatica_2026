import { useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { ChevronRight, Home } from "lucide-react";
import { SCHEMA_SLOTS, SLOT_PRIORITY, useJsonLdSlot } from "@/lib/jsonLdSlots";
import { SITE_BASE_URL } from "@/lib/siteConfig";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  const allItems = [{ label: "Início", href: "/" }, ...items];

  const schemaData = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: allItems.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item: item.href ? `${SITE_BASE_URL}${item.href}` : undefined,
      })),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(allItems)],
  );

  // Mesmo slot do PageSEO: o breadcrumb da rota (prioridade maior) prevalece.
  useJsonLdSlot(SCHEMA_SLOTS.breadcrumb, schemaData, SLOT_PRIORITY.component);

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="bg-muted/50 border-b border-border"
        style={{ fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif" }}
      >
        <div className="container mx-auto px-4 py-3">
          <ol className="flex flex-wrap items-center gap-1 text-sm">
            {allItems.map((item, index) => (
              <li key={index} className="flex min-h-6 min-w-0 max-w-full items-center">
                {index > 0 && (
                  <ChevronRight className="mx-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                {item.href && index < allItems.length - 1 ? (
                  <Link
                    to={item.href}
                    className="flex min-h-6 min-w-0 items-center gap-1 rounded-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                  >
                    {index === 0 && <Home className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span className="min-w-0 [overflow-wrap:break-word]">{item.label}</span>
                  </Link>
                ) : (
                  <span
                    aria-current={index === allItems.length - 1 ? "page" : undefined}
                    className="flex min-h-6 min-w-0 items-center gap-1 font-medium text-foreground"
                  >
                    {index === 0 && <Home className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    <span className="min-w-0 [overflow-wrap:break-word]">{item.label}</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </>
  );
};

export default Breadcrumbs;
