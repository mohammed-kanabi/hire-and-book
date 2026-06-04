import type { ReactNode } from "react";

import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";
import { MobileTabBar } from "./MobileTabBar";

export interface AppShellProps {
  children: ReactNode;
  withSidebar?: boolean;
  fullBleed?: boolean;
}

export function AppShell({ children, withSidebar = false, fullBleed = false }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground pt-16 pb-16 md:pb-0">
      <Navbar />
      <div className="flex flex-1">
        {withSidebar && <Sidebar />}
        <main className="flex-1 min-w-0">
          <div className={fullBleed ? "" : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"}>
            {children}
          </div>
        </main>
      </div>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
