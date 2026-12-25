import { cn } from "@/lib/utils";

interface SectionLabelProps {
  label: string;
  aside?: string;
  className?: string;
}

export function SectionLabel({ label, aside, className }: SectionLabelProps) {
  return (
    <div className={cn("chapter", className)}>
      <span>{label}</span>
      {aside && <span className="hidden sm:inline">{aside}</span>}
    </div>
  );
}
