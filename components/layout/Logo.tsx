import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  priority?: boolean;
  compact?: boolean;
}

export function Logo({ className, priority = false, compact = false }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Bl0odM0on home"
      className={cn("group inline-flex items-center gap-3", className)}
    >
      <span className="relative block h-10 w-10 shrink-0 overflow-hidden border border-[#3a1414] bg-black transition-colors duration-300 group-hover:border-crimson">
        <Image
          src="/logo/bl0odm0on-mark.webp"
          alt=""
          width={80}
          height={80}
          priority={priority}
          className="h-full w-full object-cover"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.7rem] leading-[0.85] tracking-[0.035em] text-ink">
          Bl0odM0on
        </span>
        {!compact ? (
          <span className="mt-1 font-mono text-[0.52rem] font-medium uppercase tracking-[0.28em] text-smoke">
            Cyber Moon
          </span>
        ) : null}
      </span>
    </Link>
  );
}
