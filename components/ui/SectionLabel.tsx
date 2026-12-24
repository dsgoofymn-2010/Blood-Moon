import { cn } from "@/lib/utils";

interface SectionLabelProps {
  index: string;
  label: string;
  aside?: string;
  className?: string;
}

export function SectionLabel({ index, label, aside, className }: SectionLabelProps) {
  return (
    <div className={cn("flex items-center justify-between gap-6", className)}>
      <span className="eyebrow">
        <span className="text-crimson">{index}</span>
        <span aria-hidden="true" className="text-line">
          /
        </span>
        <span>{label}</span>
      </span>
      {aside ? <span className="mono-label hidden sm:inline">{aside}</span> : null}
    </div>
  );
}
