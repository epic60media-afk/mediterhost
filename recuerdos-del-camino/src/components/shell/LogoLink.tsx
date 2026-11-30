"use client";
import Link from "next/link";
import { useRef } from "react";
import { Logo } from "@/components/Logo";

export const DEMO_OPEN_EVENT = "rdc:demo-open";

/** Header logo. A 2-second press opens the (discreet) demo panel for allowed users. */
export function LogoLink({ demoAllowed, homeLabel }: { demoAllowed: boolean; homeLabel: string }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fired = useRef(false);
  const start = () => {
    if (!demoAllowed) return;
    fired.current = false;
    timer.current = setTimeout(() => {
      fired.current = true;
      window.dispatchEvent(new Event(DEMO_OPEN_EVENT));
      if ("vibrate" in navigator) navigator.vibrate?.(30);
    }, 2000);
  };
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  return (
    <Link
      href="/"
      aria-label={homeLabel}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => demoAllowed && e.preventDefault()}
      onClick={(e) => {
        if (fired.current) {
          e.preventDefault();
          fired.current = false;
        }
      }}
      className="select-none [-webkit-touch-callout:none]"
    >
      <Logo compact />
    </Link>
  );
}
