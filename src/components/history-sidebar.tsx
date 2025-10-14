"use client";

import Image from "next/image";
import { History, Trash2, Wind } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-history";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export function HistorySidebar() {
  const { history, clearHistory } = useHistory();
  const { isMobile, openMobile, setOpenMobile } = useSidebar();

  const sidebarContent = (
    <>
      {history.length > 0 ? (
          <ScrollArea className="h-full">
            <div className="grid gap-4 p-4">
              {history.map((item) => (
                <div key={item.id} className="flex items-center gap-4" onClick={() => setOpenMobile(false)}>
                  <div className="relative h-16 w-16 rounded-md overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.commonName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{item.commonName}</p>
                    <p className="text-sm text-muted-foreground italic">
                      {item.scientificName}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center p-4">
            <Wind className="h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 font-semibold">No History Yet</p>
            <p className="text-sm text-muted-foreground">
              Identify a plant to see its details here.
            </p>
          </div>
        )}
    </>
  );

  const sidebarFooter = (
    <div className="mt-auto flex items-center gap-2 border-t p-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={history.length === 0} className="w-full">
              <Trash2 className="mr-2" />
              Clear History
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                identification history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => {
                clearHistory();
                setOpenMobile(false);
              }}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="right"
          className="flex w-full max-w-sm flex-col p-0"
        >
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center text-lg font-semibold">
              <History className="mr-2" />
              Identification History
            </SheetTitle>
            <SheetDescription>
              Previously identified plants are stored here.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto">
            {sidebarContent}
          </div>
          {sidebarFooter}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside
      className={cn(
        "group fixed right-0 top-0 z-20 hidden h-full w-full max-w-sm flex-col border-l bg-card text-card-foreground shadow-lg transition-transform duration-300 ease-in-out md:flex",
        "translate-x-full peer-data-[state=expanded]:translate-x-0"
      )}
    >
      <div className="flex flex-col space-y-2 border-b p-4">
        <h2 className="flex items-center text-lg font-semibold">
          <History className="mr-2" />
          Identification History
        </h2>
        <p className="text-sm text-muted-foreground">
          Previously identified plants are stored here.
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {sidebarContent}
      </div>
      {sidebarFooter}
    </aside>
  );
}
