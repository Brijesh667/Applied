/**
 * LandingNavbar
 * StashUI "resizable-navbar": full width at the top, a compact floating
 * capsule after scrolling. Auth actions route through the URL-driven dialog.
 */
import React, { useEffect, useState } from "react";
import { Button } from "../ui/stash-button.jsx";
import { MovingBorderButton } from "../ui/MovingBorder.jsx";
import { Logo } from "../ui/Logo.jsx";
import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  Navbar,
  NavBody,
  NavItems,
} from "../ui/resizable-navbar.jsx";
import { navContent } from "../../lib/landingContent.js";

export function LandingNavbar({ onOpenAuth, onOpenRegister }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <Navbar>
        <NavBody>
          <a
            href="#top"
            className="relative z-20 inline-flex shrink-0 items-center rounded-md px-1 py-1 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4"
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-primary text-[18px] font-bold leading-none text-on-primary">
                A
              </span>
              <Logo size="md" className="text-ink" />
            </span>
          </a>

          <NavItems items={navContent.links} />

          <div className="relative z-20 flex shrink-0 items-center gap-1.5">
            <Button
              className="h-9 rounded-full px-3.5 text-[14px] text-ink-soft hover:bg-ink/[0.05] hover:text-ink"
              onClick={onOpenAuth}
              variant="ghost"
            >
              {navContent.signIn}
            </Button>
            <MovingBorderButton
              type="button"
              onClick={onOpenRegister}
              borderRadius="9999px"
              duration={3600}
              containerClassName="h-9 w-auto"
              className="px-4 text-[14px] font-semibold"
            >
              {navContent.cta}
            </MovingBorderButton>
          </div>
        </NavBody>

        <MobileNav>
          <MobileNavHeader>
            <a
              href="#top"
                className="inline-flex items-center rounded-md px-1 py-1 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <Logo size="md" className="text-ink" />
            </a>
            <MobileNavToggle
              isOpen={mobileOpen}
              onClick={() => setMobileOpen((open) => !open)}
            />
          </MobileNavHeader>

          <MobileNavMenu id="landing-mobile-menu" isOpen={mobileOpen}>
            <nav aria-label="Page sections" className="flex flex-col">
              {navContent.links.map((link) => (
                <a
                  key={link.link}
                  href={link.link}
                  onClick={closeMobile}
                  className="rounded-lg px-3 py-3 text-[15px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.04] hover:text-ink focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {link.name}
                </a>
              ))}
            </nav>
            <div className="mt-2 flex flex-col gap-2 border-t border-rule pt-3">
              <Button
                className="h-10 w-full rounded-xl border-rule bg-transparent text-ink hover:bg-sunken"
                onClick={() => {
                  closeMobile();
                  onOpenAuth();
                }}
                variant="outline"
              >
                {navContent.signIn}
              </Button>
              <Button
                className="h-10 w-full rounded-xl font-semibold"
                onClick={() => {
                  closeMobile();
                  onOpenRegister();
                }}
              >
                {navContent.cta}
              </Button>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={-1}
          onClick={closeMobile}
          className="fixed inset-0 z-40 cursor-default bg-paper/70 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}
    </>
  );
}
