import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ArchiveEmptyStateProps {
  variant?: "full" | "compact";
  filtered?: boolean;
  onReset?: () => void;
}

export function ArchiveEmptyState({ variant = "full", filtered, onReset }: ArchiveEmptyStateProps) {
  if (filtered) {
    return (
      <div className="py-12 text-center">
        <p className="font-sans text-xl">No writeups match these filters.</p>
        <button type="button" onClick={onReset} className="btn btn--outline mt-5">Clear filters</button>
      </div>
    );
  }

  const compact = variant === "compact";
  return (
    <div className="empty-archive">
      <h2>Writeups</h2>
      <p>Our first competition writeup is still to come.</p>
      <Link href={compact ? "/writeups" : "/achievements"} className="btn btn--outline">
        {compact ? "Visit the archive" : "See competition results"} <ArrowUpRight size={17} aria-hidden />
      </Link>
    </div>
  );
}
