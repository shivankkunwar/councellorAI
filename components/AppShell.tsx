"use client";

import { ReactNode, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  topbar: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

export function AppShell({ topbar, sidebar, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-dvh w-dvw overflow-hidden">
      {/* Top Bar */}
      <div className="h-14 surface hairline mx-3 my-3 flex items-center px-3 relative z-50">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden mr-2"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
        {topbar}
      </div>

      {/* Main Layout */}
      <div className="mx-3 h-[calc(100dvh-4.5rem)] relative min-h-0">
        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-[300px_1fr] gap-3 h-full">
          <aside className="surface hairline overflow-hidden">{sidebar}</aside>
          <main className="surface hairline min-h-0 flex flex-col">{children}</main>
        </div>

        {/* Mobile Layout */}
        <div className="lg:hidden h-full">
          {/* Mobile Sidebar Overlay */}
          {sidebarOpen && (
            <>
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                onClick={() => setSidebarOpen(false)}
              />
              <aside className="fixed left-0 right-16 top-0 bottom-0 m-3 surface-elevated hairline rounded-2xl overflow-hidden z-50 animate-fade-in">
                {sidebar}
              </aside>
            </>
          )}
          
          {/* Mobile Main Content */}
          <main className="surface hairline h-full min-h-0 flex flex-col">{children}</main>
        </div>
      </div>
    </div>
  );
}
