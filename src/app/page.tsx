"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { Camera, Leaf, LoaderCircle, Sprout, UploadCloud, Sun, Droplets, X, History, HeartPulse, ShieldCheck, Bug, Search } from "lucide-react";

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
import { CameraCapture } from "@/components/camera-capture";
import { type IdentifyPlantFromImageOutput } from "@/ai/flows/identify-plant-from-image";
import { type DiagnosePlantOutput } from "@/ai/flows/diagnose-plant";
import { cn } from "@/lib/utils";
import { useHistory } from "@/hooks/use-history";
import { Badge } from "@/components/ui/badge";
import { useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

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
  const { state: sidebarState } = useSidebar();
  const { user, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace('/login');
    }
  }, [user, isLoaded, router]);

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
      }, 3000);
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
        <h3 className="font-headline text-xl font-semibold text-primary/90">Care Guide</h3>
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
      <div className="space-y-4 mt-6 p-4 bg-muted/80 rounded-lg border">
        <h3 className="font-headline text-xl font-semibold text-primary/90 flex items-center">
          <HeartPulse className="mr-2 h-5 w-5" />
          Health Diagnosis
        </h3>
        <Badge variant={diagnosis.isHealthy ? "secondary" : "destructive"} className="text-sm">
          {diagnosis.isHealthy ? 
            <><ShieldCheck className="mr-1.5" /> Healthy</> : 
            <><Bug className="mr-1.5" /> Needs Attention</>
          }
        </Badge>
        <div className="space-y-3 text-sm">
          <p><span className="font-semibold text-foreground/80">Diagnosis:</span> {diagnosis.diagnosis}</p>
          <p><span className="font-semibold text-foreground/80">Suggested Remedy:</span> {diagnosis.remedy}</p>
        </div>
      </div>
    )
  }

  const renderContent = () => {
    if (!isLoaded || !user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      )
    }

    switch (status) {
      case "loading":
        return (
          <div className="w-full max-w-sm text-center">
            <Card className="overflow-hidden shadow-2xl">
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
            <div className="mt-8 flex flex-col items-center text-center">
                <LoaderCircle className="animate-spin h-10 w-10 text-primary mb-4" />
                <p className="font-headline text-2xl text-primary">Identifying your plant...</p>
                <p className="text-muted-foreground">Analyzing the image, please wait.</p>
            </div>
          </div>
        );
      case "success":
        if (!plantData) return null;
        return (
          <div className="w-full max-w-5xl animate-in fade-in-50 duration-700">
             <Card className="overflow-hidden shadow-2xl border-2 border-primary/10">
              <div className="grid md:grid-cols-5">
                <div className="md:col-span-2 relative aspect-square">
                  <Image src={imagePreview!} alt={plantData.commonName} fill className="object-cover" />
                </div>
                <div className="md:col-span-3 flex flex-col">
                  <div className="flex-grow p-6 lg:p-8 space-y-6">
                    <CardHeader className="p-0">
                      <CardTitle className="font-headline text-4xl lg:text-5xl text-primary">{plantData.commonName}</CardTitle>
                      <CardDescription className="text-lg italic text-muted-foreground pt-1">{plantData.scientificName}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-6">
                      <p className="text-foreground/90 leading-relaxed text-base">{plantData.description}</p>
                      <CareGuide instructions={plantData.careInstructions} />
                      {diagnosis && <DiagnosisResult diagnosis={diagnosis} />}
                    </CardContent>
                  </div>
                  <div className="p-6 lg:p-8 bg-muted/50 border-t flex flex-col sm:flex-row gap-4">
                    {!diagnosis && !isDiagnosing && (
                      <Button onClick={handleDiagnose} size="lg" className="flex-1">
                        <HeartPulse className="mr-2 h-5 w-5" />
                        Diagnose Plant Health
                      </Button>
                    )}
                    {isDiagnosing && (
                      <Button size="lg" disabled className="flex-1">
                        <LoaderCircle className="animate-spin h-5 w-5 mr-2" />
                        Diagnosing...
                      </Button>
                    )}
                     <Button onClick={handleReset} variant="outline" size="lg" className="flex-1">
                      <Search className="mr-2 h-5 w-5"/> Identify Another
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        );
      case "initial":
      case "error":
      default:
        return (
          <div className="flex flex-col items-center text-center max-w-2xl animate-in fade-in-0 duration-500">
            <Badge variant="secondary" className="py-1 px-4 rounded-full font-medium">
              Powered by AI
            </Badge>
            <h1 className="font-headline mt-4 text-5xl sm:text-6xl md:text-7xl font-bold text-primary tracking-tight">
              Instant Plant ID
            </h1>
            <p className="mt-4 text-lg text-foreground/80 max-w-xl">
              Welcome, {user?.name}! Unsure about a plant? Let PlantDoc identify it for you. Snap a photo to learn its name, species, and care needs in seconds.
            </p>
            <div className="mt-10 w-full max-w-md">
              <div 
                className={cn(
                  "relative w-full p-2 border-2 border-dashed rounded-xl transition-all duration-300",
                  isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/30"
                )}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); }}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center justify-center space-y-4 p-10 bg-card rounded-lg shadow-inner">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <UploadCloud className="h-10 w-10 text-primary" />
                  </div>
                  <p className="font-semibold text-foreground">Drag & drop a plant photo</p>
                  <p className="text-muted-foreground text-sm">or</p>
                  <Button size="lg" onClick={() => fileInputRef.current?.click()}>
                    Browse Files
                  </Button>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or use your camera
                  </span>
                </div>
              </div>

              <Button size="lg" variant="secondary" className="w-full" onClick={() => setIsCameraOpen(true)}>
                <Camera className="mr-2 h-5 w-5" />
                Take a Photo
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <div className={cn("fixed inset-0 -z-10 h-full w-full bg-background bg-grid-pattern transition-all duration-300", sidebarState === 'expanded' ? 'md:ml-80' : '')} />
      <div className={cn("container mx-auto flex min-h-full w-full flex-col items-center justify-center p-4 sm:p-8 transition-all duration-300", sidebarState === 'expanded' ? 'md:ml-80' : '')}>
        {renderContent()}
      </div>
      <CameraCapture 
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </>
  );
}
