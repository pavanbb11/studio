"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { Camera, Leaf, LoaderCircle, Sprout, UploadCloud, Sun, Droplets, X, History, HeartPulse, ShieldCheck, Bug } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { identifyPlantAction, diagnosePlantAction } from "@/app/actions";
import { Logo } from "@/components/logo";
import { CameraCapture } from "@/components/camera-capture";
import { type IdentifyPlantFromImageOutput } from "@/ai/flows/identify-plant-from-image";
import { type DiagnosePlantOutput } from "@/ai/flows/diagnose-plant";
import { cn } from "@/lib/utils";
import { HistorySidebar } from "@/components/history-sidebar";
import { useHistory } from "@/hooks/use-history";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [status, setStatus] = useState<"initial" | "loading" | "success" | "error">("initial");
  const [plantData, setPlantData] = useState<IdentifyPlantFromImageOutput | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosePlantOutput | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { addHistoryItem } = useHistory();

  useEffect(() => {
    if (status === 'success' && plantData && imagePreview) {
      addHistoryItem({
        ...plantData,
        id: new Date().toISOString(),
        imageUrl: imagePreview,
      });
    }
  }, [status, plantData, imagePreview, addHistoryItem]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      processFile(file);
    } else {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please drop an image file.",
      });
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUri = reader.result as string;
      setImagePreview(dataUri);
      handleSubmit(dataUri);
    };
    reader.readAsDataURL(file);
  };
  
  const handleCameraCapture = (dataUri: string) => {
    setIsCameraOpen(false);
    setImagePreview(dataUri);
    handleSubmit(dataUri);
  };

  const handleSubmit = async (dataUri: string) => {
    setStatus("loading");
    setDiagnosis(null);
    setIsDiagnosing(false);
    const result = await identifyPlantAction(dataUri);
    if (result.success) {
      setPlantData(result.data);
      setStatus("success");
    } else {
      setStatus("error");
      toast({
        variant: "destructive",
        title: "Identification Failed",
        description: result.error,
      });
      // Reset to initial state after error
      setTimeout(() => {
        handleReset();
      }, 2000);
    }
  };

  const handleDiagnose = async () => {
    if (!imagePreview || !plantData) return;
    setIsDiagnosing(true);
    setDiagnosis(null);
    const result = await diagnosePlantAction({
      photoDataUri: imagePreview,
      commonName: plantData.commonName,
      scientificName: plantData.scientificName,
    });
    if (result.success) {
      setDiagnosis(result.data);
    } else {
      toast({
        variant: "destructive",
        title: "Diagnosis Failed",
        description: result.error,
      });
    }
    setIsDiagnosing(false);
  };

  const handleReset = () => {
    setStatus("initial");
    setPlantData(null);
    setImagePreview(null);
    setDiagnosis(null);
    setIsDiagnosing(false);
  };
  
  const CareGuide = ({ instructions }: { instructions: string }) => {
    const careItems = useMemo(() => {
      return instructions.split('\n').map(item => item.trim()).filter(item => item);
    }, [instructions]);

    const getIcon = (item: string) => {
      const lowerItem = item.toLowerCase();
      if (lowerItem.includes('sun') || lowerItem.includes('light')) return <Sun className="h-5 w-5 text-amber-500" />;
      if (lowerItem.includes('water') || lowerItem.includes('soil')) return <Droplets className="h-5 w-5 text-sky-500" />;
      return <Sprout className="h-5 w-5 text-primary" />;
    };
    
    return (
      <div className="space-y-4">
        <h3 className="font-headline text-xl font-semibold text-primary">Care Guide</h3>
        <ul className="space-y-3">
          {careItems.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="mt-1 flex-shrink-0">{getIcon(item)}</div>
              <p className="text-foreground/90">{item.replace(/^- /, '')}</p>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  
  const DiagnosisResult = ({ diagnosis }: { diagnosis: DiagnosePlantOutput }) => {
    return (
      <div className="space-y-4 mt-6 p-4 bg-secondary/50 rounded-lg">
        <h3 className="font-headline text-xl font-semibold text-primary flex items-center">
          <HeartPulse className="mr-2 h-5 w-5" />
          Health Diagnosis
        </h3>
        {diagnosis.isHealthy ? (
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-600" />
            <p className="font-semibold text-green-700">This plant appears to be healthy!</p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Bug className="h-5 w-5 text-destructive" />
            <p className="font-semibold text-destructive">This plant may have some issues.</p>
          </div>
        )}
        <div className="space-y-2">
          <p><span className="font-semibold">Diagnosis:</span> {diagnosis.diagnosis}</p>
          <p><span className="font-semibold">Suggested Remedy:</span> {diagnosis.remedy}</p>
        </div>
      </div>
    )
  }

  const renderContent = () => {
    switch (status) {
      case "loading":
        return (
          <div className="w-full max-w-sm">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-square w-full bg-muted flex items-center justify-center">
                  {imagePreview ? (
                    <Image src={imagePreview} alt="Plant preview" width={400} height={400} className="w-full h-full object-cover" />
                  ) : (
                    <Skeleton className="h-full w-full" />
                  )}
                </div>
              </CardContent>
            </Card>
            <div className="mt-6 flex flex-col items-center text-center">
                <LoaderCircle className="animate-spin h-8 w-8 text-primary mb-4" />
                <p className="font-headline text-xl text-primary">Identifying your plant...</p>
                <p className="text-muted-foreground">Please wait a moment.</p>
            </div>
          </div>
        );
      case "success":
        if (!plantData) return null;
        return (
          <div className="w-full max-w-4xl">
             <Card className="overflow-hidden shadow-lg animate-in fade-in-50 duration-500">
              <div className="grid md:grid-cols-2">
                <div className="relative aspect-square">
                  <Image src={imagePreview!} alt={plantData.commonName} fill className="object-cover" />
                  {diagnosis && (
                    <Badge variant={diagnosis.isHealthy ? "default" : "destructive"} className="absolute top-4 right-4 text-sm">
                      {diagnosis.isHealthy ? 
                        <><ShieldCheck className="mr-1.5" /> Healthy</> : 
                        <><Bug className="mr-1.5" /> Needs Attention</>
                      }
                    </Badge>
                  )}
                </div>
                <div className="flex flex-col p-6 lg:p-8">
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-3xl lg:text-4xl text-primary">{plantData.commonName}</CardTitle>
                    <CardDescription className="text-lg italic text-muted-foreground pt-1">{plantData.scientificName}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow p-0 mt-6 space-y-6">
                    <p className="text-foreground/90 leading-relaxed">{plantData.description}</p>
                    <CareGuide instructions={plantData.careInstructions} />
                    {!diagnosis && !isDiagnosing && (
                      <Button onClick={handleDiagnose} className="mt-4">
                        <HeartPulse className="mr-2 h-4 w-4" />
                        Diagnose Plant Health
                      </Button>
                    )}
                    {isDiagnosing && (
                      <div className="flex items-center gap-2 mt-4 text-primary">
                        <LoaderCircle className="animate-spin h-5 w-5" />
                        <p>Diagnosing...</p>
                      </div>
                    )}
                    {diagnosis && <DiagnosisResult diagnosis={diagnosis} />}
                  </CardContent>
                </div>
              </div>
            </Card>
             <div className="mt-8 text-center">
              <Button onClick={handleReset} variant="outline" size="lg">
                <Leaf className="mr-2 h-4 w-4"/> Identify Another Plant
              </Button>
            </div>
          </div>
        );
      case "initial":
      case "error":
      default:
        return (
          <div className="flex flex-col items-center text-center max-w-2xl">
            <h2 className="font-headline text-4xl sm:text-5xl md:text-6xl text-primary tracking-tight">Snap a Plant, Get the Facts</h2>
            <p className="mt-4 text-lg text-foreground/80 max-w-xl">
              Curious about a plant? Use PlantDoc to instantly identify species and learn how to care for them.
            </p>
            <Card 
              className={cn("mt-8 w-full max-w-lg transition-all duration-300", isDragging && "ring-2 ring-primary ring-offset-2 ring-offset-background")}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }}
              onDrop={handleDrop}
            >
              <CardHeader>
                <CardTitle className="font-headline text-2xl text-primary">Identify Your Plant</CardTitle>
                <CardDescription>Upload a photo or use your device's camera.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="flex-1" onClick={() => fileInputRef.current?.click()}>
                    <UploadCloud className="mr-2 h-5 w-5" />
                    Upload Image
                  </Button>
                  <Button size="lg" variant="secondary" className="flex-1" onClick={() => setIsCameraOpen(true)}>
                    <Camera className="mr-2 h-5 w-5" />
                    Use Camera
                  </Button>
                </div>
                 <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                      Or drop an image here
                    </span>
                  </div>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <>
      <HistorySidebar />
      <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8 bg-grid-green-200/[0.2] dark:bg-grid-green-900/[0.2]">
        <header className="absolute top-6 left-6 flex items-center gap-4">
          <Logo />
        </header>
        <div className="absolute top-6 right-6">
          <SidebarTrigger>
            <History className="h-5 w-5" />
          </SidebarTrigger>
        </div>
        {renderContent()}
      </main>
      <CameraCapture 
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </>
  );
}
