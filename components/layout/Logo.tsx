import { SmartLink } from "@/components/ui/SmartLink";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
  onNavigate?: () => void;
}

export function Logo({ className, compact, onNavigate }: LogoProps) {
  return (
    <SmartLink href="/#home" onClick={onNavigate} aria-label="Bl0odM0on home" className={cn("brand", className)}>
      <svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">
        <path fill="#f32924" d="M48 11C36 1 16 4 8 20c-6 11-4 23 1 29l12-10-5 6 15-10-4 1 16-16-3 1 9-9-10 6zM54 17l-6 6 3-5-19 17 6-3-14 12 3-1-13 11c11 7 26 8 37-3 8-8 12-22 3-34Z" />
        <path d="M1 57C21 42 36 30 48 17l2 2C37 33 17 50 1 57Zm44-44 10 10-1 2-11-11zm4 1 11-12 3 3-12 11z" />
      </svg>
      <span>Bl0odM0on</span>
      {!compact && <span lang="ja" className="brand-seal" aria-hidden="true">血月</span>}
    </SmartLink>
  );
}
