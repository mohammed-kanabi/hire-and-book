import type { ReactNode } from "react";

import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";

export interface AppShellProps {
  children: ReactNode;
  withSidebar?: boolean;
  fullBleed?: boolean;
}

export function AppShell({ children, withSidebar = false, fullBleed = false }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground pt-16">
      <Navbar />
      <div className="flex flex-1">
        {withSidebar && <Sidebar />}
        <main className="flex-1">
          <div className={fullBleed ? "" : "mx-auto w-full max-w-7xl px-4 py-8"}>
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
