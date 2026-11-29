"use client";
import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo.jsx";

/**
 * Resizable navigation bar (StashUI: resizable-navbar)
 * Full width at the top of the page, then a compact floating capsule after
 * a short scroll. Rewritten for Applied's landing tokens, accessible mobile
 * menu and reduced-motion support.
 */
export const Navbar = ({ children, className }) => {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setVisible(latest > 32);
  });

  return (
    <motion.div
      ref={ref}
      className={cn("sticky inset-x-0 top-0 z-50 w-full", className)}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, { visible })
          : child,
      )}
    </motion.div>
  );
};

export const NavBody = ({ children, className, visible }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        visible
          ? {
              maxWidth: 920,
              marginTop: 12,
              borderRadius: 999,
              backgroundColor: "rgba(5, 10, 19, 0.82)",
              borderColor: "var(--color-rule)",
              boxShadow: "0 24px 60px -34px rgb(0 0 0 / 0.9)",
            }
          : {
              maxWidth: 1180,
              marginTop: 0,
              borderRadius: 22,
              backgroundColor: "rgba(5, 10, 19, 0.42)",
              borderColor: "rgba(26, 41, 66, 0)",
              boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)",
            }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 260, damping: 40 }
      }
      className={cn(
        "relative mx-auto hidden w-full items-center justify-between gap-6 border px-5 py-2 backdrop-blur-xl lg:flex",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const NavItems = ({ items, className, onItemClick }) => {
  return (
    <nav
      aria-label="Page sections"
      className={cn(
        "absolute inset-0 hidden items-center justify-center gap-1 lg:flex",
        className,
      )}
    >
      {items.map((item) => (
        <a
          key={item.link}
          href={item.link}
          onClick={onItemClick}
          className="relative rounded-full px-3.5 py-2 text-[14px] leading-none font-medium text-ink-soft transition-colors duration-150 hover:bg-ink/[0.04] hover:text-ink focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {item.name}
        </a>
      ))}
    </nav>
  );
};

export const MobileNav = ({ children, className, visible }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        visible
          ? {
              marginTop: 8,
              borderRadius: 20,
              backgroundColor: "rgba(5, 10, 19, 0.9)",
              borderColor: "var(--color-rule)",
            }
          : {
              marginTop: 0,
              borderRadius: 16,
              backgroundColor: "rgba(5, 10, 19, 0.45)",
              borderColor: "rgba(26, 41, 66, 0)",
            }
      }
      transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
      className={cn(
        "relative mx-auto flex w-full max-w-[calc(100vw-1.5rem)] flex-col items-center border px-3 py-2 backdrop-blur-xl lg:hidden",
        className,
      )}
    >
      {children}
    </motion.div>
  );
};

export const MobileNavHeader = ({ children, className }) => {
  return (
    <div
      className={cn(
        "flex h-11 w-full flex-row items-center justify-between",
        className,
      )}
    >
      {children}
    </div>
  );
};

export const MobileNavMenu = ({ children, className, isOpen, id }) => {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id={id}
          initial={reduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
          className={cn(
            "absolute inset-x-0 top-[calc(100%+8px)] z-50 flex w-full flex-col gap-1 rounded-2xl border border-rule bg-surface p-3 shadow-[0_24px_60px_-24px_rgb(0_0_0_/_0.8)]",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const MobileNavToggle = ({ isOpen, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-expanded={isOpen}
      aria-controls="landing-mobile-menu"
      className="inline-flex size-10 items-center justify-center rounded-full border border-rule bg-surface text-ink transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
      {isOpen ? <X className="size-4" /> : <Menu className="size-4" />}
    </button>
  );
};

export const NavbarLogo = ({ className }) => {
  return (
    <a
      href="#top"
      aria-label="Applied home"
      className={cn(
        "relative z-20 flex items-center rounded-md px-1 py-1 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4",
        className,
      )}
    >
      <Logo size="md" className="text-ink" />
    </a>
  );
};
