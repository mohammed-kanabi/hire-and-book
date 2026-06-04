import type { ReactNode } from "react";

/**
 * Wraps the whole app in a phone-shaped frame on tablet/desktop,
 * and renders full-screen on real phones. Pure presentation — does
 * NOT alter any page content or styling inside.
 */
export function MobileViewport({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-gradient-brand-soft md:bg-neutral-200 md:py-6">
      <div
        className="
          relative mx-auto flex flex-col bg-background overflow-hidden
          w-full min-h-screen
          md:w-[414px] md:min-h-0 md:h-[calc(100vh-3rem)] md:max-h-[900px]
          md:rounded-[2.5rem] md:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35),0_0_0_10px_#111,0_0_0_12px_#333]
          md:border md:border-black/40
        "
      >
        {/* Faux notch — desktop only */}
        <div className="hidden md:block pointer-events-none absolute left-1/2 top-2 z-50 h-5 w-28 -translate-x-1/2 rounded-full bg-black/90" />
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] scroll-smooth">
          {children}
        </div>
      </div>
    </div>
  );
}