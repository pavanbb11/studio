
"use client";

import { useState } from 'react';
import { LoaderCircle, MapPin, Sparkles, Sprout, Sun, CloudRain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { suggestCropsWithWeatherAction } from '@/app/actions';
import { type SuggestCropsWithWeatherOutput } from '@/ai/flows/suggest-crops-with-weather';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type SoilData = {
  properties: {
    [key: string]: {
      M: {
        sl1: {
          mean: number;
        }
      }
    }
  }
};


type WeatherData = {
  current: {
    temperature_2m: number;
    precipitation: number;
  };
};

async function fetchSoilDetails(lat: number, lon: number): Promise<SoilData> {
  const response = await fetch(`https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=clay&property=sand&property=silt&property=phh2o&property=nitrogen&depth=0-5cm&value=mean&value=uncertainty`);
  if (!response.ok) {
    throw new Error('Failed to fetch soil data');
  }
  const data = await response.json();
  return data;
}

async function fetchWeatherDetails(lat: number, lon: number): Promise<WeatherData> {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation`);
    if (!response.ok) {
        throw new Error('Failed to fetch weather data');
    }
    return response.json();
}

const SoilTextureTriangle = ({ sand, silt, clay }: { sand: number, silt: number, clay: number }) => {
    const total = sand + silt + clay;
    if (total === 0) {
      return (
        <div className="relative w-full aspect-square max-w-[200px] mx-auto mt-4">
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon points="5,95 50,5 95,95" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="1" />
                <text x="50" y="99" textAnchor="middle" fontSize="5" fill="hsl(var(--muted-foreground))">Sand %</text>
                <text x="3" y="5" textAnchor="start" transform="rotate(-60 5 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Clay %</text>
                <text x="97" y="5" textAnchor="end" transform="rotate(60 95 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Silt %</text>
            </svg>
        </div>
      );
    }
    
    // Position the dot based on clay and sand percentages.
    const sandP = (sand / total) * 100;
    const clayP = (clay / total) * 100;
    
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
  const [status, setStatus] = useState<'idle' | 'fetching-location' | 'fetching-data' | 'fetching-suggestions' | 'success' | 'error'>('idle');
  const [soilData, setSoilData] = useState<SoilData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestCropsWithWeatherOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getSoilAndWeatherData = () => {
    setStatus('fetching-location');
    setError(null);
    setSoilData(null);
    setWeatherData(null);
    setSuggestions(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setStatus('fetching-data');
        Promise.all([
            fetchSoilDetails(latitude, longitude),
            fetchWeatherDetails(latitude, longitude)
        ])
          .then(async ([soil, weather]) => {
            setSoilData(soil);
            setWeatherData(weather);
            setStatus('fetching-suggestions');
            
            const clay = soil.properties.clay?.M.sl1.mean / 10 ?? 0;
            const sand = soil.properties.sand?.M.sl1.mean / 10 ?? 0;
            const silt = soil.properties.silt?.M.sl1.mean / 10 ?? 0;
            const ph = soil.properties.phh2o?.M.sl1.mean / 10 ?? 0;
            const nitrogen = soil.properties.nitrogen?.M.sl1.mean ?? 0;
            const month = new Date().toLocaleString('default', { month: 'long' });
            const temperature = weather?.current?.temperature_2m ?? 0;
            const precipitation = weather?.current?.precipitation ?? 0;

            try {
              const suggestionResult = await suggestCropsWithWeatherAction({ 
                  clay: isNaN(clay) ? 0 : clay,
                  sand: isNaN(sand) ? 0 : sand,
                  silt: isNaN(silt) ? 0 : silt,
                  ph: isNaN(ph) ? 0 : ph,
                  nitrogen: isNaN(nitrogen) ? 0 : nitrogen,
                  month,
                  temperature: isNaN(temperature) ? 0 : temperature,
                  precipitation: isNaN(precipitation) ? 0 : precipitation
              });
              if(suggestionResult.success) {
                  setSuggestions(suggestionResult.data);
              } else {
                  setError("Could not fetch crop suggestions, but here is the soil and weather data.");
              }
            } catch (suggestionError) {
              console.error("Suggestion fetching failed:", suggestionError);
              setError("AI suggestions failed, but here is the soil and weather data.");
            } finally {
              setStatus('success');
            }
          })
          .catch(err => {
            setError('Failed to fetch soil or weather details. Please try again.');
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
              <CardTitle className="font-headline text-3xl">Analyze Your Environment</CardTitle>
              <CardDescription>Get soil and weather data plus AI-powered crop suggestions for your current location.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" onClick={getSoilAndWeatherData}>
                <MapPin className="mr-2 h-5 w-5" />
                Scan My Location
              </Button>
            </CardContent>
          </div>
        );
      case 'fetching-location':
        return renderLoadingState("Getting your location...", "Please wait while we access your device's coordinates.");
      case 'fetching-data':
        return renderLoadingState("Fetching environmental data...", "Contacting soil and weather databases.");
      case 'fetching-suggestions':
         return renderLoadingState("AI is analyzing your environment...", "Generating personalized crop suggestions for you.");
      case 'error':
        return (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {error}
                <Button variant="link" onClick={getSoilAndWeatherData} className="p-0 h-auto mt-2">Try again</Button>
              </AlertDescription>
            </Alert>
          </div>
        );
      case 'success':
        if (soilData && weatherData) {
            const clay = soilData.properties.clay?.M.sl1.mean / 10 ?? 0;
            const sand = soilData.properties.sand?.M.sl1.mean / 10 ?? 0;
            const silt = soilData.properties.silt?.M.sl1.mean / 10 ?? 0;
            const ph = soilData.properties.phh2o?.M.sl1.mean / 10 ?? 0;
            const nitrogen = soilData.properties.nitrogen?.M.sl1.mean ?? 0;
            const temperature = weatherData.current.temperature_2m;
            const precipitation = weatherData.current.precipitation;


          return (
            <div className="w-full">
              <CardHeader>
                <CardTitle className="font-headline text-3xl">Environmental Analysis</CardTitle>
                <CardDescription>Soil and weather data for your location, with AI-powered suggestions.</CardDescription>
              </CardHeader>
              <CardContent className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary'>Current Weather</CardTitle>
                        </CardHeader>
                        <CardContent className='flex justify-around items-center'>
                            <div className='text-center'>
                                <Sun className='h-8 w-8 text-amber-500 mx-auto mb-1' />
                                <p className='font-bold text-lg'>{temperature}°C</p>
                                <p className='text-sm text-muted-foreground'>Temperature</p>
                            </div>
                            <div className='text-center'>
                                <CloudRain className='h-8 w-8 text-sky-500 mx-auto mb-1' />
                                <p className='font-bold text-lg'>{precipitation} mm</p>
                                <p className='text-sm text-muted-foreground'>Precipitation</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary'>Soil Composition (0-5cm)</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                <span className="font-semibold text-muted-foreground">pH Level:</span>
                                <span>{ph.toFixed(1)}</span>
                                </div>
                                <Progress value={(ph / 14) * 100} className="h-2" />
                            </div>
                            
                            <div className="flex justify-between">
                                <span className="font-semibold text-muted-foreground">Nitrogen (cg/kg):</span>
                                <span>{nitrogen.toFixed(1)}</span>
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
                        </CardContent>
                    </Card>
                </div>
                
                <div className="space-y-6">
                {suggestions && suggestions.crops.length > 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl text-primary flex items-center">
                                <Sparkles className="h-5 w-5 mr-2" />
                                AI Crop Suggestions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {suggestions.crops.map((crop, index) => (
                                <div key={index} className='p-4 bg-muted/50 rounded-lg border'>
                                    <p className='font-semibold flex items-center text-base'><Sprout className='h-4 w-4 mr-2 text-primary/80'/>{crop.name}</p>
                                    <p className='text-muted-foreground text-sm mt-1'>{crop.reason}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                ) : (
                  error && (
                    <Alert variant="destructive">
                      <AlertTitle>Suggestion Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )
                )}
                 <Button variant="outline" onClick={getSoilAndWeatherData} className="w-full">
                  Refresh Data
                </Button>
                </div>
              </CardContent>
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
        <Card className="max-w-6xl mx-auto my-8 animate-in fade-in-50 duration-700">
            {renderContent()}
        </Card>
    </div>
  );
}

    