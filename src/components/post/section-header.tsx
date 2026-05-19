import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeader({
  title,
  subtitle,
  icon,
  href,
  cta = "View all",
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="flex items-end justify-between mb-5 mt-12 first:mt-0">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5">
          {icon}
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-[rgb(var(--muted-foreground))] mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="hidden sm:inline-flex items-center gap-1 text-sm text-[rgb(var(--muted-foreground))] hover:text-violet-300 transition-colors"
        >
          {cta}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
