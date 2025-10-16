
"use client";

import { useState } from 'react';
import { LoaderCircle, MapPin, Sparkles, Sprout, Sun, CloudRain, Droplets } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cultivationAdvisorAction, suggestCropsWithWeatherAction } from '@/app/actions';
import { type CultivationAdvisorOutput } from '@/ai/flows/cultivation-advisor';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { type SuggestCropsWithWeatherOutput } from '@/ai/flows/suggest-crops-with-weather';

type SoilData = {
  properties: {
    phh2o: { M: { sl1: { mean: number } } },
    ocd: { M: { sl1: { mean: number } } },
    clay: { M: { sl1: { mean: number } } },
    sand: { M: { sl1: { mean: number } } },
    silt: { M: { sl1: { mean: number } } },
    nitrogen: { M: { sl1: { mean: number } } },
  }
};

type WeatherData = {
  current: {
    temperature_2m: number;
    precipitation: number;
    relative_humidity_2m: number;
  };
};

async function fetchSoilDetails(lat: number, lon: number): Promise<SoilData> {
  const response = await fetch(`https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lon}&lat=${lat}&property=phh2o&property=ocd&property=clay&property=sand&property=silt&property=nitrogen&depth=0-5cm&value=mean`);
  if (!response.ok) {
    throw new Error('Failed to fetch soil data');
  }
  return response.json();
}

async function fetchWeatherDetails(lat: number, lon: number): Promise<WeatherData> {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,relative_humidity_2m`);
    if (!response.ok) {
        throw new Error('Failed to fetch weather data');
    }
    return response.json();
}

const SoilTextureTriangle = ({ sand, silt, clay }: { sand: number, silt: number, clay: number }) => {
    const total = sand + silt + clay;
    if (total === 0) return null; // Avoid division by zero

    const sandNorm = sand / total;
    const siltNorm = silt / total;
    const clayNorm = clay / total;

    const x = (siltNorm + clayNorm / 2) * 100;
    const y = clayNorm * 100 * (Math.sqrt(3)/2);
    
    return (
        <div className="relative w-full aspect-square max-w-[200px] mx-auto">
             <svg viewBox="0 0 100 87" className='w-full h-full'>
                <polygon points="50,0 100,87 0,87" fill="hsl(var(--muted))" />
                <path d="M50,0 L0,87 M0,87 L100,87 M100,87 L50,0" stroke="hsl(var(--border))" strokeWidth="0.5" />
                <text x="50" y="85" textAnchor="middle" fontSize="5" fill="hsl(var(--muted-foreground))">Sand %</text>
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
  const [suggestions, setSuggestions] = useState<CultivationAdvisorOutput | null>(null);
  const [location, setLocation] = useState<{lat: number, lon: number} | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getCultivationData = () => {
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
        setLocation({ lat: latitude, lon: longitude });
        setStatus('fetching-data');
        Promise.all([
            fetchSoilDetails(latitude, longitude),
            fetchWeatherDetails(latitude, longitude)
        ])
          .then(async ([soil, weather]) => {
            setSoilData(soil);
            setWeatherData(weather);
            setStatus('fetching-suggestions');
            
            const ph = soil.properties.phh2o?.M?.sl1?.mean / 10 ?? 7.0;
            const temperature = weather?.current?.temperature_2m ?? 25;
            const precipitation = weather?.current?.precipitation ?? 0;
            const humidity = weather?.current?.relative_humidity_2m ?? 50;

            try {
              const suggestionResult = await cultivationAdvisorAction({ 
                  ph,
                  temperature,
                  precipitation,
                  humidity
              });

              if(suggestionResult.success) {
                  setSuggestions(suggestionResult.data);
              } else {
                  setError("Could not fetch crop suggestions, but here is the environmental data.");
              }
            } catch (suggestionError) {
              console.error("Suggestion fetching failed:", suggestionError);
              setError("AI suggestions failed, but here is the environmental data.");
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
              <CardTitle className="font-headline text-3xl">🌾 Smart Cultivation Advisor</CardTitle>
              <CardDescription>Get AI-powered crop suggestions based on your local soil and weather.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" onClick={getCultivationData}>
                <MapPin className="mr-2 h-5 w-5" />
                Check My Location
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
                <Button variant="link" onClick={getCultivationData} className="p-0 h-auto mt-2">Try again</Button>
              </AlertDescription>
            </Alert>
          </div>
        );
      case 'success':
        if (soilData && weatherData) {
          const ph = soilData.properties.phh2o?.M?.sl1?.mean / 10 ?? 7.0;
          const organicCarbon = soilData.properties.ocd?.M?.sl1?.mean / 10 ?? 0;
          const clay = soilData.properties.clay?.M?.sl1?.mean ?? 0;
          const sand = soilData.properties.sand?.M?.sl1?.mean ?? 0;
          const silt = soilData.properties.silt?.M?.sl1?.mean ?? 0;
          const nitrogen = soilData.properties.nitrogen?.M?.sl1?.mean / 100 ?? 0;
          const temperature = weatherData.current.temperature_2m;
          const precipitation = weatherData.current.precipitation;
          const humidity = weatherData.current.relative_humidity_2m;

          return (
            <div className="w-full">
              <CardHeader>
                <CardTitle className="font-headline text-3xl">Cultivation Report</CardTitle>
                <CardDescription>
                  Analysis for your location: {location?.lat.toFixed(3)}, {location?.lon.toFixed(3)}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary'>🌦️ Current Weather</CardTitle>
                        </CardHeader>
                        <CardContent className='grid grid-cols-3 gap-2 text-center'>
                            <div>
                                <Sun className='h-8 w-8 text-amber-500 mx-auto mb-1' />
                                <p className='font-bold text-lg'>{temperature.toFixed(1)}°C</p>
                                <p className='text-sm text-muted-foreground'>Temperature</p>
                            </div>
                            <div>
                                <Droplets className='h-8 w-8 text-cyan-500 mx-auto mb-1' />
                                <p className='font-bold text-lg'>{humidity.toFixed(0)}%</p>
                                <p className='text-sm text-muted-foreground'>Humidity</p>
                            </div>
                            <div>
                                <CloudRain className='h-8 w-8 text-sky-500 mx-auto mb-1' />
                                <p className='font-bold text-lg'>{precipitation.toFixed(1)} mm</p>
                                <p className='text-sm text-muted-foreground'>Precipitation</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary'>🧪 Soil Data (Surface)</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="font-bold text-lg">{ph.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">pH</p>
                            </div>
                            <div>
                                <p className="font-bold text-lg">{organicCarbon.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">Organic Carbon (g/kg)</p>
                            </div>
                            <div>
                                <p className="font-bold text-lg">{nitrogen.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">Nitrogen (cg/kg)</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                         <CardHeader>
                            <CardTitle className='text-xl text-primary'>🪨 Soil Texture</CardTitle>
                        </CardHeader>
                        <CardContent>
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
                                Recommended Crops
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
                 <Button variant="outline" onClick={getCultivationData} className="w-full">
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
        <Card className="max-w-4xl mx-auto my-8 animate-in fade-in-50 duration-700">
            {renderContent()}
        </Card>
    </div>
  );
}
