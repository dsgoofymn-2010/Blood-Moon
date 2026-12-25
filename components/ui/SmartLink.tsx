"use client";

import Link from "next/link";
import { LinkProgress } from "./LinkProgress";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { scrollToHash } from "@/lib/scroll";

type SmartLinkProps = ComponentProps<typeof Link>;

/**
 * Next Link that smooth-scrolls when the destination is a hash on the current
 * page, and lets Next handle cross-page navigation.
 */
export function SmartLink({ href, onClick, children, ...props }: SmartLinkProps) {
  const pathname = usePathname();
  const hrefString = typeof href === "string" ? href : href.pathname ?? "";

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!hrefString.includes("#")) return;

    const [path] = hrefString.split("#");
    const targetPath = path || pathname;
    if (targetPath !== pathname) return;

    const handled = scrollToHash(hrefString);
    if (handled) event.preventDefault();
  }

  return <Link href={href} onClick={handleClick} {...props}>{children}<LinkProgress /></Link>;
}
