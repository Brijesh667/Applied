"use client";

import {
  createContext,
  useContext,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const SidebarContext = createContext(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}) => {
  const [openState, setOpenState] = useState(false);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({ children, open, setOpen, animate }) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen, animate } = useSidebar();
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      aria-label="Sidebar"
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col overflow-hidden border-r border-rule bg-paper px-3 py-4 lg:flex",
        className,
      )}
      animate={{ width: animate ? (open ? "264px" : "76px") : "264px" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 360, damping: 36 }
      }
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) {
          setOpen(false);
        }
      }}
      {...props}
    >
      {children}
    </motion.aside>
  );
};

export const SidebarLink = ({ link, className, ...props }) => {
  const { open, animate } = useSidebar();

  return (
    <Link
      to={link.href}
      aria-current={link.active ? "page" : undefined}
      title={link.label}
      className={cn(
        "group/sidebar flex min-h-10 w-full min-w-0 items-center rounded-[9px] px-1.5 py-2 outline-none transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
        open ? "justify-start gap-2.5" : "justify-center gap-0",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="flex shrink-0 items-center justify-center">
        {link.icon}
      </span>
      <motion.span
        animate={{
          width: animate ? (open ? "auto" : 0) : "auto",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        initial={false}
        className={cn(
          "inline-block overflow-hidden whitespace-nowrap text-[14px] font-medium",
          link.active
            ? "text-ink"
            : "text-ink-soft group-hover/sidebar:text-ink",
        )}
      >
        {link.label}
      </motion.span>
    </Link>
  );
};
