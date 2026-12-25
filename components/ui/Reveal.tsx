import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "span";
}

export function Reveal({ children, className, delay = 0, as: Tag = "div" }: RevealProps) {
  return <Tag className={cn("reveal", delay > 0 && "reveal-later", className)}>{children}</Tag>;
}
