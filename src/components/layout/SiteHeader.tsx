"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { navTree } from "@/lib/content/categories";
import { SITE_NAME } from "@/lib/site";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

function isBareChromePath(pathname: string) {
  if (pathname === "/") return true;
  return pathname.startsWith("/category/") || pathname.startsWith("/post/");
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (isBareChromePath(pathname)) return null;

  return (
    <header className="site-top">
      <div className="container masthead-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-name">{SITE_NAME}</span>
        </Link>

        <nav className="nav-desktop" aria-label="Primary">
          {navTree.map((item) => {
            const active = pathname.startsWith(`/category/${item.slug}`);
            return (
              <Link
                key={item.slug}
                href={`/category/${item.slug}`}
                className="nav-link"
                data-active={active}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="masthead-actions">
          <ThemeToggle />
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <HugeiconsIcon
              icon={open ? Cancel01Icon : Menu01Icon}
              size={20}
              strokeWidth={1.8}
            />
          </button>
        </div>
      </div>

      <div id="mobile-nav" className="container mobile-panel" data-open={open}>
        {navTree.map((item) => (
          <Link
            key={item.slug}
            href={`/category/${item.slug}`}
            className="mobile-link"
            onClick={() => setOpen(false)}
          >
            {item.name}
          </Link>
        ))}
      </div>
    </header>
  );
}
