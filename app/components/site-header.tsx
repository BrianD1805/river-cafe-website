"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation, siteHref, socials } from "../site-links";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="The River Café – Home" onClick={() => setOpen(false)}>
          <Image src="/images/logo.png" alt="The River Café" width={60} height={104} unoptimized preload className="brand-logo" />
          <span className="mobile-brand" aria-hidden="true">The River Café</span>
        </Link>
        <button type="button" className="menu-toggle" ref={toggle} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>
          <span className="menu-toggle-lines" aria-hidden="true"><span /><span /><span /></span>
        </button>
        <div id="site-navigation" className="navigation-panel" data-open={open}>
          <nav className="main-nav" aria-label="Main navigation">
            <ul>
              {navigation.map(item => (
                <li key={item.path}>
                  <a href={siteHref(item.path)} aria-current={pathname === item.path ? "page" : undefined} onClick={() => setOpen(false)}>
                    <span>{item.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="social-links" aria-label="Social media">
            {socials.map(social => (
              <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name} className={`social-link ${social.className}`}><span aria-hidden="true">{social.mark}</span></a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
