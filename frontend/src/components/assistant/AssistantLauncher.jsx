import React from "react";
import { Sparkles } from "lucide-react";
import { Button } from "../ui/Button.jsx";
import { useAssistant } from "../../context/AssistantContext.jsx";

/**
 * Mobile/tablet entry point. Desktop uses the sidebar button instead.
 */
export function AssistantLauncher() {
  const { open } = useAssistant();

  return (
    <Button
      aria-label="Open Applied Assistant"
      aria-haspopup="dialog"
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 h-11 gap-2 rounded-full px-4 text-[13px] font-semibold shadow-[0_18px_44px_-18px_rgb(var(--glow-rgb)/0.85)] ring-1 ring-primary-tint/30 md:bottom-6 lg:hidden"
      onClick={open}
      size="md"
    >
      <Sparkles className="size-4" />
      Ask Applied
    </Button>
  );
}

export default AssistantLauncher;
