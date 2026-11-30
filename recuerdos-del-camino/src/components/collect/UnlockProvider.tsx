"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { UnlockOverlay, type UnlockCard } from "./UnlockOverlay";

type Ctx = { show: (card: UnlockCard, bonus: UnlockCard | null) => void };
const UnlockContext = createContext<Ctx | null>(null);

/**
 * Hosts the unlock animation above the page, so it survives the refresh that
 * swaps the locked card for the collected one underneath.
 */
export function UnlockProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ card: UnlockCard; bonus: UnlockCard | null } | null>(null);
  const show = useCallback((card: UnlockCard, bonus: UnlockCard | null) => setState({ card, bonus }), []);
  const close = useCallback(() => setState(null), []);
  return (
    <UnlockContext.Provider value={{ show }}>
      {children}
      {state && <UnlockOverlay card={state.card} bonus={state.bonus} onClose={close} />}
    </UnlockContext.Provider>
  );
}

export function useUnlock(): Ctx {
  const c = useContext(UnlockContext);
  if (!c) throw new Error("useUnlock outside UnlockProvider");
  return c;
}
