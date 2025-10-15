
"use client";

import { useState } from 'react';
import { LoaderCircle, MapPin, BrainCircuit, Bot, Sparkles, Sprout } from 'lucide-react';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { suggestCropsAction } from '@/app/actions';
import { type SuggestCropsOutput } from '@/ai/flows/suggest-crops';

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

export function SoilDetails() {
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

            const suggestionResult = await suggestCropsAction({ clay, sand, silt, ph, nitrogen, month });
            if(suggestionResult.success) {
                setSuggestions(suggestionResult.data);
            } else {
                // If suggestions fail, we can still show the soil data
                setError("Could not fetch crop suggestions, but here is the soil data.");
            }
            setStatus('success');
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

  const renderContent = () => {
    switch (status) {
      case 'idle':
        return (
          <div className="p-4 text-center">
            <Button onClick={getSoilData}>
              <MapPin className="mr-2 h-4 w-4" /> Get Soil Data for My Location
            </Button>
          </div>
        );
      case 'fetching-location':
        return (
          <div className="flex items-center justify-center p-4">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2">Getting your location...</span>
          </div>
        );
      case 'fetching-soil':
        return (
          <div className="flex items-center justify-center p-4">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2">Fetching soil data...</span>
          </div>
        );
      case 'fetching-suggestions':
         return (
          <div className="flex items-center justify-center p-4">
            <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
            <span className="ml-2">AI is analyzing soil...</span>
          </div>
        );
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
          const ph = soilData.properties.phh2o?.depths[0].vealues.mean / 10 ?? 0;
          const nitrogen = soilData.properties.nitrogen?.depths[0].values.mean ?? 0;

          return (
            <div className="space-y-4 text-sm px-2">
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

                <div>
                  <h4 className="font-semibold text-muted-foreground mb-2 mt-4">Soil Composition (0-5cm):</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center"><span>Clay</span> <span className="font-medium">{clay.toFixed(1)}%</span></div>
                    <Progress value={clay} className="h-2" />
                    <div className="flex justify-between items-center"><span>Sand</span> <span className="font-medium">{sand.toFixed(1)}%</span></div>
                    <Progress value={sand} className="h-2" />
                    <div className="flex justify-between items-center"><span>Silt</span> <span className="font-medium">{silt.toFixed(1)}%</span></div>
                    <Progress value={silt} className="h-2" />
                  </div>
                  <SoilTextureTriangle sand={sand} silt={silt} clay={clay} />
                </div>
                
                {suggestions && suggestions.crops.length > 0 && (
                    <div>
                        <h4 className="font-semibold text-muted-foreground mb-3 mt-4 flex items-center">
                            <Sparkles className="h-4 w-4 mr-2 text-primary" />
                            AI Crop Suggestions
                        </h4>
                        <div className="space-y-3">
                            {suggestions.crops.map((crop, index) => (
                                <div key={index} className='p-3 bg-muted/50 rounded-md'>
                                    <p className='font-semibold flex items-center'><Sprout className='h-4 w-4 mr-2 text-primary/80'/>{crop.name}</p>
                                    <p className='text-muted-foreground text-xs mt-1'>{crop.reason}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <Button variant="link" size="sm" onClick={getSoilData} className="w-full">
                  Refresh Data
                </Button>
            </div>
          );
        }
        return null;
        
      default:
        return null;
    }
  }

  return (
    <div className="py-2">
      {renderContent()}
    </div>
  );
}
