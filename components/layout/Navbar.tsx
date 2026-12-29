"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { team } from "@/data/team";
import { Logo } from "@/components/layout/Logo";
import { SmartLink } from "@/components/ui/SmartLink";
import { lockPageScroll, scrollToHash } from "@/lib/scroll";

interface NavItem {
  key: string;
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Home", href: "/#home" },
  { key: "members", label: "Members", href: "/#members" },
  { key: "achievements", label: "Results", href: "/achievements" },
  { key: "writeups", label: "Writeups", href: "/writeups" },
  { key: "events", label: "Events", href: "/events" },
  { key: "upcoming", label: "Calendar", href: "/#upcoming" },
];

const HOME_SECTIONS = ["home", "members", "about", "arsenal", "achievements", "archive", "upcoming"];

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.032, delayChildren: 0.035 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function Navbar({ accountLabel, membership }: {
  accountLabel: string;
  membership: "apply" | "complete" | "pending" | null;
}) {
  const requestLabel = membership === "pending" ? "Request pending"
    : membership === "complete" ? "Complete request" : "Request membership";
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const top = document.getElementById("page-start");
    if (!top) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
      rootMargin: "24px 0px 0px",
    });
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const elements = HOME_SECTIONS.map((id) => document.getElementById(id)).filter(
      (element): element is HTMLElement => element !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id === "archive" ? "writeups" : entry.target.id);
          }
        }
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    lockPageScroll(true);

    const panel = menuRef.current;
    const getFocusable = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null);

    const focusTimer = window.setTimeout(() => {
      const focusable = getFocusable();
      focusable[0]?.focus();
    }, 40);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      lockPageScroll(false);
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [menuOpen]);

  const routeKey = pathname.startsWith("/achievements")
    ? "achievements"
    : pathname.startsWith("/writeups")
      ? "writeups"
      : pathname.startsWith("/members")
        ? "members"
        : pathname === "/events" ? "events" : "";
  const activeKey = isHome ? activeSection : routeKey;
  const solid = scrolled || !isHome || menuOpen;

  function handleMobileNav(event: MouseEvent<HTMLAnchorElement>, href: string) {
    const isSamePageHash =
      href.includes("#") && (href.startsWith("/#") ? pathname === "/" : true);
    if (isSamePageHash) {
      event.preventDefault();
      setMenuOpen(false);
      window.requestAnimationFrame(() => scrollToHash(href));
      return;
    }
    setMenuOpen(false);
  }

  return (
    <MotionConfig reducedMotion="user">
      <header
        className="nav-shell fixed inset-x-0 top-0 z-50 border-b border-transparent"
        data-scrolled={solid}
      >
        <div className="container-shell flex h-[var(--nav-height)] items-center justify-between gap-2">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-3 lg:flex xl:gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = item.key === activeKey;
              return (
                <SmartLink
                  key={item.key}
                  href={item.href}
                  className="nav-link"
                  data-active={isActive}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.label}
                </SmartLink>
              );
            })}
          </nav>

          <div className="nav-actions" data-player={!!membership}>
            <a href={team.ctftime.profileUrl} target="_blank" rel="noreferrer" className="nav-ctf">
              CTFtime <ArrowUpRight size={16} aria-hidden />
            </a>
            {membership && (
              <Link className="nav-account nav-request" href={membership === "pending" ? "/account" : "/account?membership=request"}>
                {requestLabel}
              </Link>
            )}
            <Link href="/account" className="nav-account" aria-current={pathname === "/account" ? "page" : undefined}
              title={accountLabel} aria-label={accountLabel}>
              {membership && <UserRound size={17} aria-hidden />}
              <span>{accountLabel}</span>
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-crimson lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Open navigation menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="container-shell flex h-[var(--nav-height)] shrink-0 items-center justify-between border-b border-line">
              <Logo compact onNavigate={() => setMenuOpen(false)} />
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center border border-[#3a1d1d] text-ink transition-colors hover:border-crimson hover:text-crimson"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
              >
                <X size={22} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="container-shell flex flex-1 flex-col py-8 sm:py-10">
              <motion.nav
                aria-label="Mobile primary"
                variants={listVariants}
                initial="hidden"
                animate="show"
              >
                <ul>
                  {NAV_ITEMS.map((item) => {
                    const isActive = item.key === activeKey;
                    return (
                      <motion.li key={item.key} variants={itemVariants}>
                        <Link
                          href={item.href}
                          className="mobile-menu__link"
                          data-active={isActive}
                          aria-current={isActive ? "page" : undefined}
                          onClick={(event) => handleMobileNav(event, item.href)}
                        >
                          <span>{item.label}</span>
                          <span className="mobile-menu__index flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.16em] text-smoke">
                            <ArrowUpRight size={17} strokeWidth={1.5} aria-hidden="true" />
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.nav>
              <div className="mobile-tools">
                <a href={team.ctftime.profileUrl} target="_blank" rel="noreferrer">CTFtime <ArrowUpRight size={17} /></a>
                <Link href="/account" onClick={() => setMenuOpen(false)}>
                  {accountLabel}
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
