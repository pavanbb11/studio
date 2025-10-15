
"use client";

import { useState } from 'react';
import { LoaderCircle, MapPin, Sparkles, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { suggestCropsAction } from '@/app/actions';
import { type SuggestCropsOutput } from '@/ai/flows/suggest-crops';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type SoilProperty = {
  mean: number;
  uncertainty: number;
};

type SoilLayer = {
  depths: {
    label: string;
    values: SoilProperty;
  }[];
};

type SoilData = {
  properties: {
    clay?: SoilLayer;
    sand?: SoilLayer;
    silt?: SoilLayer;
    phh2o?: SoilLayer;
    nitrogen?: SoilLayer;
  };
};

async function fetchSoilDetails(lat: number, lon: number): Promise<SoilData> {
  const response = await fetch(`https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=clay&property=sand&property=silt&property=phh2o&property=nitrogen&depth=0-5cm&value=mean`);
  if (!response.ok) {
    throw new Error('Failed to fetch soil data');
  }
  const data = await response.json();
  return data;
}

const SoilTextureTriangle = ({ sand, silt, clay }: { sand: number, silt: number, clay: number }) => {
    const total = sand + silt + clay;
    const sandP = total > 0 ? (sand / total) * 100 : 33.3;
    const clayP = total > 0 ? (clay / total) * 100 : 33.3;
    
    // Position the dot based on clay and sand percentages.
    const x = 5 + (sandP * 0.9);
    const y = 95 - (clayP * 0.9);

    return (
        <div className="relative w-full aspect-square max-w-[200px] mx-auto mt-4">
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon points="5,95 50,5 95,95" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="1" />
                <text x="50" y="99" textAnchor="middle" fontSize="5" fill="hsl(var(--muted-foreground))">Sand %</text>
                <text x="3" y="5" textAnchor="start" transform="rotate(-60 5 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Clay %</text>
                <text x="97" y="5" textAnchor="end" transform="rotate(60 95 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Silt %</text>
                <circle cx={x} cy={y} r="2" fill="hsl(var(--primary))" />
            </svg>
        </div>
    );
};

export default function SoilDetailsPage() {
  const [status, setStatus] = useState<'idle' | 'fetching-location' | 'fetching-soil' | 'fetching-suggestions' | 'success' | 'error'>('idle');
  const [soilData, setSoilData] = useState<SoilData | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestCropsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getSoilData = () => {
    setStatus('fetching-location');
    setError(null);
    setSoilData(null);
    setSuggestions(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setStatus('fetching-soil');
        fetchSoilDetails(latitude, longitude)
          .then(async data => {
            setSoilData(data);
            setStatus('fetching-suggestions');
            
            const clay = data.properties.clay?.depths[0].values.mean / 10 ?? 0;
            const sand = data.properties.sand?.depths[0].values.mean / 10 ?? 0;
            const silt = data.properties.silt?.depths[0].values.mean / 10 ?? 0;
            const ph = data.properties.phh2o?.depths[0].values.mean / 10 ?? 0;
            const nitrogen = data.properties.nitrogen?.depths[0].values.mean ?? 0;
            const month = new Date().toLocaleString('default', { month: 'long' });

            try {
              const suggestionResult = await suggestCropsAction({ clay, sand, silt, ph, nitrogen, month });
              if(suggestionResult.success) {
                  setSuggestions(suggestionResult.data);
              } else {
                  setError("Could not fetch crop suggestions, but here is the soil data.");
              }
            } catch (suggestionError) {
              console.error("Suggestion fetching failed:", suggestionError);
              setError("AI suggestions failed, but here is the soil data.");
            } finally {
              setStatus('success');
            }
          })
          .catch(err => {
            setError('Failed to fetch soil details. Please try again.');
            setStatus('error');
            console.error(err);
          });
      },
      (err) => {
        let message = "Could not get your location. ";
        if (err.code === 1) { // PERMISSION_DENIED
          message += "Please allow location access in your browser settings.";
        } else {
          message += "Please try again.";
        }
        setError(message);
        setStatus('error');
      }
    );
  };
  
  const renderLoadingState = (title: string, description: string) => (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <LoaderCircle className="h-10 w-10 animate-spin text-primary mb-4" />
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );

  const renderContent = () => {
    switch (status) {
      case 'idle':
        return (
          <div className="text-center">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Analyze Your Soil</CardTitle>
              <CardDescription>Get detailed soil composition data and AI-powered crop suggestions based on your current location.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" onClick={getSoilData}>
                <MapPin className="mr-2 h-5 w-5" />
                Get Soil Data for My Location
              </Button>
            </CardContent>
          </div>
        );
      case 'fetching-location':
        return renderLoadingState("Getting your location...", "Please wait while we access your device's coordinates.");
      case 'fetching-soil':
        return renderLoadingState("Fetching soil data...", "Contacting the ISRIC Soil Grids database.");
      case 'fetching-suggestions':
         return renderLoadingState("AI is analyzing your soil...", "Generating personalized crop suggestions for you.");
      case 'error':
        return (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {error}
                <Button variant="link" onClick={getSoilData} className="p-0 h-auto mt-2">Try again</Button>
              </AlertDescription>
            </Alert>
          </div>
        );
      case 'success':
        if (soilData) {
          const clay = soilData.properties.clay?.depths[0].values.mean / 10 ?? 0;
          const sand = soilData.properties.sand?.depths[0].values.mean / 10 ?? 0;
          const silt = soilData.properties.silt?.depths[0].values.mean / 10 ?? 0;
          const ph = soilData.properties.phh2o?.depths[0].values.mean / 10 ?? 0;
          const nitrogen = soilData.properties.nitrogen?.depths[0].values.mean ?? 0;

          return (
            <div className="w-full">
              <CardHeader>
                <CardTitle className="font-headline text-3xl">Soil Analysis Complete</CardTitle>
                <CardDescription>Here is the soil data for your current location and some AI-powered suggestions.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-primary">Soil Composition (0-5cm)</h3>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-muted-foreground">pH Level:</span>
                      <span>{ph.toFixed(1)}</span>
                    </div>
                    <Progress value={(ph / 14) * 100} className="h-2" />
                  </div>
                  
                  <div className="flex justify-between">
                      <span className="font-semibold text-muted-foreground">Nitrogen (cg/kg):</span>
                      <span>{nitrogen}</span>
                  </div>

                  <div className="space-y-2 pt-4">
                    <div className="flex justify-between items-center"><span>Clay</span> <span className="font-medium">{clay.toFixed(1)}%</span></div>
                    <Progress value={clay} className="h-2" />
                    <div className="flex justify-between items-center"><span>Sand</span> <span className="font-medium">{sand.toFixed(1)}%</span></div>
                    <Progress value={sand} className="h-2" />
                    <div className="flex justify-between items-center"><span>Silt</span> <span className="font-medium">{silt.toFixed(1)}%</span></div>
                    <Progress value={silt} className="h-2" />
                  </div>
                  <SoilTextureTriangle sand={sand} silt={silt} clay={clay} />
                </div>
                
                {suggestions && suggestions.crops.length > 0 ? (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-primary flex items-center">
                            <Sparkles className="h-5 w-5 mr-2" />
                            AI Crop Suggestions
                        </h3>
                        <div className="space-y-3">
                            {suggestions.crops.map((crop, index) => (
                                <div key={index} className='p-4 bg-muted/50 rounded-lg border'>
                                    <p className='font-semibold flex items-center text-base'><Sprout className='h-4 w-4 mr-2 text-primary/80'/>{crop.name}</p>
                                    <p className='text-muted-foreground text-sm mt-1'>{crop.reason}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                  error && (
                    <Alert variant="destructive">
                      <AlertTitle>Suggestion Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )
                )}
              </CardContent>
              <div className="p-6 pt-0">
                <Button variant="outline" onClick={getSoilData} className="w-full">
                  Refresh Data
                </Button>
              </div>
            </div>
          );
        }
        return null;
        
      default:
        return null;
    }
  }

  return (
    <div className="container mx-auto p-4 sm:p-8">
        <Card className="max-w-4xl mx-auto my-8 animate-in fade-in-50 duration-700">
            {renderContent()}
        </Card>
    </div>
  );
}
