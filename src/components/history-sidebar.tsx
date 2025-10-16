
"use client";

import Image from "next/image";
import Link from "next/link";
import { History, Trash2, Wind, X, ShieldCheck, Bug, Users, PanelLeft, Mountain, Sprout, MessageSquare } from "lucide-react";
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
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button";
import { useHistory } from "@/hooks/use-history";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";


export function HistorySidebar() {
  const { history, clearHistory } = useHistory();
  const { open, setOpen, isMobile, openMobile, setOpenMobile } = useSidebar();

  const handleClose = () => {
    if (isMobile) {
      setOpenMobile(false);
    } else {
      setOpen(false);
    }
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex-grow flex flex-col px-4 pt-4 overflow-y-auto">
        
          <div className="border-b">
              <Link href="/soil-details" passHref>
                <Button variant="ghost" className="w-full justify-start py-6 text-base font-semibold" onClick={handleClose}>
                  <Sprout className="mr-2 h-5 w-5" />
                  Smart Crops Suggestions
                </Button>
              </Link>
          </div>
          <div className="border-b">
              <Link href="/dr-farmer" passHref>
                <Button variant="ghost" className="w-full justify-start py-6 text-base font-semibold" onClick={handleClose}>
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Dr. Farmer
                </Button>
              </Link>
          </div>

          <div className="flex-grow" />

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="history" className="border-b-0">
              <AccordionTrigger className="py-4 hover:no-underline flex-shrink-0">
                <div className="flex items-center text-base font-semibold">
                  <History className="mr-2 h-5 w-5" />
                  History
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {history.length > 0 ? (
                  <ScrollArea className="h-[30vh] pr-2">
                    <div className="grid gap-4 py-2">
                      {history.map((item) => (
                        <div key={item.id} className="flex items-start gap-4 cursor-pointer hover:bg-muted/50 p-2 rounded-md" onClick={handleClose}>
                          <div className="relative h-16 w-16 rounded-md overflow-hidden flex-shrink-0">
                            <Image
                              src={item.imageUrl}
                              alt={item.commonName}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <p className="font-semibold truncate">{item.commonName}</p>
                            <p className="text-sm text-muted-foreground italic truncate">
                              {item.scientificName}
                            </p>
                            {item.diagnosis && (
                              <Badge variant={item.diagnosis.isHealthy ? 'secondary' : 'destructive'} className="mt-1 text-xs">
                                {item.diagnosis.isHealthy ? 
                                  <><ShieldCheck className="mr-1 h-3 w-3" /> Healthy</> : 
                                  <><Bug className="mr-1 h-3 w-3" /> Needs Attention</>
                                }
                              </Badge>
                            )}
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
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="developers" className="border-b-0">
              <AccordionTrigger className="py-4 hover:no-underline">
                <div className="flex items-center text-base font-semibold">
                  <Users className="mr-2 h-5 w-5" />
                  Developers
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 px-2 py-2 text-sm text-foreground">
                  <p>Pavan AV</p>
                  <p>Ranjit R</p>
                  <p>Manoj S</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
      </div>

      <div className="mt-auto p-4 border-t">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={history.length === 0} className="w-full">
              <Trash2 className="mr-2 h-4 w-4" />
              Clear History
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your identification history.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => {
                clearHistory();
                handleClose();
              }}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );


  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side="left" className="flex w-full max-w-sm flex-col p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center text-lg font-semibold">
              <PanelLeft className="mr-2 h-5 w-5" />
              PlantDoc Menu
            </SheetTitle>
          </SheetHeader>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <aside
      className={cn(
        "group fixed left-0 top-0 z-20 hidden h-full w-80 flex-col border-r bg-card text-card-foreground shadow-lg transition-transform duration-300 ease-in-out md:flex",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="flex items-center text-lg font-semibold">
          <PanelLeft className="mr-2 h-5 w-5" />
          PlantDoc Menu
        </h2>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} className="h-8 w-8">
            <X className="h-4 w-4" />
        </Button>
      </div>
      {sidebarContent}
    </aside>
  );
}
