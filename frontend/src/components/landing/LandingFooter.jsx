/**
 * LandingFooter
 * StashUI "footer-bento": the closing call to action and the quiet links.
 */
import React from "react";
import { BentoFooter } from "../ui/footer-bento.jsx";

export function LandingFooter({ onOpenAuth, onOpenRegister }) {
  return (
    <BentoFooter onOpenAuth={onOpenAuth} onOpenRegister={onOpenRegister} />
  );
}
