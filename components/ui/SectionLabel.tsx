import { cn } from "@/lib/utils";

interface SectionLabelProps {
  index: string;
  label: string;
  aside?: string;
  className?: string;
}

export function SectionLabel({ index, label, aside, className }: SectionLabelProps) {
  return (
    <div className={cn("chapter", className)}>
      <span><b>{index}</b> {label}</span>
      {aside && <span className="hidden sm:inline">{aside}</span>}
    </div>
  );
}
