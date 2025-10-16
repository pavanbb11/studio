"use client";

import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { HistorySidebar } from "@/components/history-sidebar";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { LogOut, PanelLeft } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isDrFarmerPage = pathname === '/dr-farmer';

  if (isDrFarmerPage) {
    return (
        <div className="flex-1 flex flex-col h-screen">
          {children}
        </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex flex-1">
        <HistorySidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          {user && (
            <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b">
              <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-4">
                  <SidebarTrigger>
                    <PanelLeft className="h-5 w-5" />
                  </SidebarTrigger>
                  <Logo />
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground hidden sm:inline">
                    Welcome, {user.name}
                  </span>
                  <Button variant="ghost" size="icon" onClick={logout}>
                    <LogOut className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </header>
          )}
          <main className={cn("flex-grow", user && "pt-16")}>
            {children}
          </main>
          {user && (
            <footer className="bg-muted/50 border-t">
              <div className="container mx-auto py-6 px-4 text-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} PlantDoc. All rights reserved.</p>
              </div>
            </footer>
          )}
        </div>
      </div>
    </SidebarProvider>
  );
}
