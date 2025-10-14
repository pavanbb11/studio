import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Inter, Lora } from 'next/font/google';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { History } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { HistorySidebar } from '@/components/history-sidebar';

const fontBody = Inter({ subsets: ['latin'], variable: '--font-body' });
const fontHeadline = Lora({ subsets: ['latin'], variable: '--font-headline', style: ['normal', 'italic']});

export const metadata: Metadata = {
  title: 'PlantDoc',
  description: 'Identify any plant from a photo.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("font-body antialiased min-h-screen", fontBody.variable, fontHeadline.variable)}>
        <SidebarProvider>
          <div className="flex">
            <HistorySidebar />
            <div className="flex-1 flex flex-col min-h-screen">
              <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-sm border-b">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger>
                      <History className="h-5 w-5" />
                    </SidebarTrigger>
                    <Logo />
                  </div>
                </div>
              </header>
              <main className="flex-grow pt-16">
                {children}
              </main>
              <footer className="bg-muted/50 border-t">
                <div className="container mx-auto py-6 px-4 text-center text-sm text-muted-foreground">
                  <p>&copy; {new Date().getFullYear()} PlantDoc. All rights reserved.</p>
                </div>
              </footer>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
