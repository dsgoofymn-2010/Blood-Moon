import type { ReactNode } from "react";
import { Flag, Info, Lightbulb, TriangleAlert } from "lucide-react";

type CalloutType = "note" | "tip" | "warning" | "flag";

const CALLOUT_META: Record<
  CalloutType,
  { label: string; Icon: typeof Info }
> = {
  note: { label: "Note", Icon: Info },
  tip: { label: "Tip", Icon: Lightbulb },
  warning: { label: "Warning", Icon: TriangleAlert },
  flag: { label: "Flag", Icon: Flag },
};

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}

/** Editorial callout available inside MDX writeups as <Callout type="tip">. */
export function Callout({ type = "note", title, children }: CalloutProps) {
  const meta = CALLOUT_META[type] ?? CALLOUT_META.note;
  const Icon = meta.Icon;

  return (
    <aside className="mdx-callout" data-callout={type}>
      <p className="mdx-callout__title">
        <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
        {title ?? meta.label}
      </p>
      <div className="mdx-callout__body">{children}</div>
    </aside>
  );
}
