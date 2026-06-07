import type { ReactNode } from "react";

import { MobileTabBar } from "./MobileTabBar";
import { AppBar } from "./AppBar";

export interface AppShellProps {
  children: ReactNode;
  withSidebar?: boolean;
  fullBleed?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function AppShell({ children, withSidebar: _withSidebar = false, fullBleed = false }: AppShellProps) {
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-background text-foreground shadow-xl">
        <AppBar />
        <main className="flex-1 min-w-0 pb-32">
          <div className={fullBleed ? "" : "px-4 py-6"}>
            {children}
          </div>
        </main>
        <MobileTabBar />
      </div>
    </div>
  );
}
