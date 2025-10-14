import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Inter, Lora } from 'next/font/google';
import { cn } from '@/lib/utils';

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
      <body className={cn("font-body antialiased", fontBody.variable, fontHeadline.variable)}>
        <SidebarProvider>
          {children}
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
