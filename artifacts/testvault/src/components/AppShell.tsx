import React, { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface AppShellProps {
  children: ReactNode;
  hideNav?: boolean;
}

export function AppShell({ children, hideNav = false }: AppShellProps) {
  return (
    <div className="min-h-[100dvh] w-full max-w-[430px] mx-auto bg-background text-foreground flex flex-col relative overflow-hidden shadow-2xl sm:border-x sm:border-border/30">
      <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pb-24 scrollbar-hide">
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
