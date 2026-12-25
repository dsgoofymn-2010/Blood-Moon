import Image from "next/image";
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
      <Image
        src="/logo/bl0odm0on-mark.webp"
        alt=""
        width={64}
        height={64}
        sizes="(max-width: 760px) 38px, 45px"
        className="brand-mark"
        aria-hidden="true"
      />
      <span>Bl0odM0on</span>
      {!compact && <span lang="ja" className="brand-seal" aria-hidden="true">血月</span>}
    </SmartLink>
  );
}
