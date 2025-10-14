"use client";

import Image from "next/image";
import { History, Trash2, Wind } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarTitle,
  SidebarDescription,
} from "@/components/ui/sidebar-new";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-history";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { useSidebar } from "@/components/ui/sidebar";

export function HistorySidebar() {
  const { history, clearHistory } = useHistory();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarTitle>
          <History className="mr-2" />
          Identification History
        </SidebarTitle>
        <SidebarDescription>
          Previously identified plants are stored here.
        </SidebarDescription>
      </SidebarHeader>
      <SidebarContent>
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
      </SidebarContent>
      <SidebarFooter>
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
      </SidebarFooter>
    </Sidebar>
  );
}
