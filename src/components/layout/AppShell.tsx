import type { ReactNode } from "react";

import { MobileTabBar } from "./MobileTabBar";
import { AppBar } from "./AppBar";
import { CompareDock } from "@/components/vendors/CompareDock";

export interface AppShellProps {
  children: ReactNode;
  withSidebar?: boolean;
  fullBleed?: boolean;
  /** Use a wide desktop layout (e.g. admin panel) instead of the mobile-frame look. */
  wide?: boolean;
  /** Hide the bottom mobile tab bar (useful for desktop admin views). */
  hideMobileTabBar?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AppShell({
  children,
  withSidebar: _withSidebar = false,
  fullBleed = false,
  wide = false,
  hideMobileTabBar = false,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-muted/30">
      <div
        className={
          wide
            ? "relative mx-auto flex min-h-screen w-full max-w-[1600px] flex-col bg-background text-foreground shadow-xl"
            : "relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-background text-foreground shadow-xl"
        }
      >
        <AppBar />
        <main className={`flex-1 min-w-0 ${hideMobileTabBar ? "pb-6" : "pb-32"}`}>
          <div className={fullBleed ? "" : "px-4 py-6"}>
            {children}
          </div>
        </main>
        {!hideMobileTabBar && <CompareDock />}
        {!hideMobileTabBar && <MobileTabBar />}
      </div>
    </div>
  );
}
