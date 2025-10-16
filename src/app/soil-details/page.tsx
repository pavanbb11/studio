
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LoaderCircle, MapPin, Sparkles, Sun, CloudRain, Droplets, FlaskConical, Thermometer, Leaf, Wind, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

type SoilData = {
  properties: {
    phh2o: { M: { sl1: { mean: number } } };
    ocd: { M: { sl1: { mean: number } } };
    clay: { M: { sl1: { mean: number } } };
    sand: { M: { sl1: { mean: number } } };
    silt: { M: { sl1: { mean: number } } };
    nitrogen: { M: { sl1: { mean: number } } };
  }
};

type WeatherData = {
  current: {
    temperature_2m: number;
    precipitation: number;
    relative_humidity_2m: number;
  };
};

type CropSuggestion = {
    crops: string[];
    reason: string;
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

function suggestCrops(ph: number, temp: number, humidity: number, rain: number): CropSuggestion {
  let crops: string[] = [];
  let reason = "";

  if (ph < 5.5) {
    reason += "Soil is acidic. ";
  } else if (ph >= 5.5 && ph <= 7.5) {
    reason += "Soil is neutral and fertile. ";
  } else {
    reason += "Soil is alkaline. ";
  }

  if (temp >= 20 && temp <= 32 && humidity >= 50 && rain >= 50) {
    crops = ["Rice 🌾", "Tomato 🍅", "Maize 🌽", "Banana 🍌"];
    reason += "Warm and humid climate favors rice, maize, and vegetables.";
  } 
  else if (temp < 20 && humidity < 50) {
    crops = ["Wheat 🌾", "Barley 🌿", "Mustard 🌻"];
    reason += "Cool and dry weather suits wheat and mustard.";
  } 
  else if (temp > 30 && ph > 7.5) {
    crops = ["Cotton 👕", "Millet 🌾", "Pulses 🫘"];
    reason += "Hot and dry with alkaline soil suits cotton and pulses.";
  } 
  else if (rain < 40 && humidity < 50) {
    crops = ["Groundnut 🥜", "Sunflower 🌻", "Bajra 🌾"];
    reason += "Low rainfall region favors drought-tolerant crops.";
  } 
  else if (ph < 6 && humidity > 60) {
    crops = ["Tea 🍃", "Potato 🥔", "Pineapple 🍍"];
    reason += "Acidic soil and humid weather suit tea and potatoes.";
  } 
  else {
    crops = ["Sugarcane 🍬", "Sorghum 🌾", "Soybean 🌱"];
    reason += "Moderate climate — balanced soil good for sugarcane or soybean.";
  }

  return { crops, reason };
}

export default function SoilDetailsPage() {
  const [status, setStatus] = useState<'initial' | 'fetching-location' | 'fetching-data' | 'success' | 'error'>('initial');
  const [soilData, setSoilData] = useState<SoilData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [suggestions, setSuggestions] = useState<CropSuggestion | null>(null);
  const [location, setLocation] = useState<{lat: number, lon: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace('/login');
    }
  }, [user, isLoaded, router]);
  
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
          .then(([soil, weather]) => {
            setSoilData(soil);
            setWeatherData(weather);

            const ph = (soil.properties.phh2o?.M?.sl1?.mean ?? 70) / 10;
            const temperature = weather.current.temperature_2m ?? 25;
            const precipitation = weather.current.precipitation ?? 0;
            const humidity = weather.current.relative_humidity_2m ?? 50;
            
            const cropSuggestions = suggestCrops(ph, temperature, humidity, precipitation);
            setSuggestions(cropSuggestions);
            setStatus('success');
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
    <div className="flex flex-col items-center justify-center p-8 text-center min-h-[400px]">
      <LoaderCircle className="h-10 w-10 animate-spin text-primary mb-4" />
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );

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
      case 'fetching-location':
        return renderLoadingState("Getting your location...", "Please wait while we access your device's coordinates.");
      case 'fetching-data':
        return renderLoadingState("Fetching environmental data...", "Contacting soil and weather databases.");
      case 'error':
        return (
          <div className="p-4 min-h-[400px] flex items-center justify-center">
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
        if (soilData && weatherData && suggestions) {
          const ph = (soilData.properties.phh2o?.M?.sl1?.mean ?? 70) / 10;
          const organicCarbon = (soilData.properties.ocd?.M?.sl1?.mean ?? 0) / 10;
          const nitrogen = (soilData.properties.nitrogen?.M?.sl1?.mean ?? 0) / 100;
          const temperature = weatherData.current.temperature_2m;
          const precipitation = weatherData.current.precipitation;
          const humidity = weatherData.current.relative_humidity_2m;

          const DataPoint = ({ icon, label, value, unit }: { icon: React.ReactNode, label: string, value: string | number, unit?: string }) => (
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="p-2 bg-primary/10 rounded-lg">{icon}</div>
                <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="text-lg font-bold text-foreground">{value} {unit}</p>
                </div>
            </div>
          );

          return (
            <div className="w-full">
              <CardHeader>
                <CardTitle className="font-headline text-3xl">Smart Crops Suggestions</CardTitle>
                <CardDescription>
                  Analysis for your location: {location?.lat.toFixed(3)}, {location?.lon.toFixed(3)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Recommended Crops */}
                {suggestions && suggestions.crops.length > 0 ? (
                    <div>
                        <h3 className="text-xl font-headline font-semibold text-primary mb-4 flex items-center"><Sparkles className="h-5 w-5 mr-2" />Recommended Crops</h3>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {suggestions.crops.map((crop, index) => (
                                <div key={index} className='p-4 bg-primary/10 rounded-lg text-center'>
                                    <p className='font-bold text-lg text-primary/90'>{crop}</p>
                                </div>
                            ))}
                        </div>
                        <div className='mt-4 p-4 bg-muted rounded-lg border'>
                            <p className='font-semibold flex items-center text-md'>Reasoning</p>
                            <p className='text-sm text-foreground/80 mt-2'>{suggestions.reason}</p>
                        </div>
                    </div>
                ) : (
                  <Alert>
                      <AlertTitle>No Suggestions Available</AlertTitle>
                      <AlertDescription>Could not generate crop suggestions at this time.</AlertDescription>
                  </Alert>
                )}
                
                <Separator />

                {/* Environmental Data */}
                <div>
                    <h3 className="text-xl font-headline font-semibold text-primary mb-4">Environmental Data</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <DataPoint icon={<Thermometer className="h-6 w-6 text-red-500" />} label="Temperature" value={temperature.toFixed(1)} unit="°C" />
                        <DataPoint icon={<Droplets className="h-6 w-6 text-blue-500" />} label="Humidity" value={humidity.toFixed(0)} unit="%" />
                        <DataPoint icon={<CloudRain className="h-6 w-6 text-gray-500" />} label="Rainfall" value={precipitation.toFixed(1)} unit="mm" />
                        <DataPoint icon={<FlaskConical className="h-6 w-6 text-indigo-500" />} label="Soil pH" value={ph.toFixed(2)} />
                        <DataPoint icon={<Leaf className="h-6 w-6 text-green-600" />} label="Nitrogen" value={nitrogen.toFixed(2)} unit="g/kg" />
                        <DataPoint icon={<Wind className="h-6 w-6 text-slate-500" />} label="Organic Carbon" value={organicCarbon.toFixed(2)} unit="g/kg" />
                    </div>
                </div>

                <Separator />

                <div className="text-center flex justify-center gap-4">
                    <Button variant="outline" onClick={getCultivationData} size="lg">
                        Refresh Data
                    </Button>
                     <Link href="/" passHref>
                        <Button size="lg">
                            <Home className="mr-2 h-5 w-5" />
                            Go to Home
                        </Button>
                    </Link>
                </div>
              </CardContent>
            </div>
          );
        }
        return null;
      case 'initial':
      default:
        return (
            <div className="text-center p-8 min-h-[400px] flex flex-col justify-center items-center">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Smart Crops Suggestions</CardTitle>
                    <CardDescription>Get crop suggestions based on your soil and weather data</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={getCultivationData} size="lg">
                        <MapPin className="mr-2 h-5 w-5" />
                        Check My Location
                    </Button>
                </CardContent>
            </div>
        );
    }
  }

  return (
    <div className="container mx-auto p-4 sm:p-8 flex items-center justify-center min-h-full">
        <Card className="max-w-4xl w-full mx-auto my-8 animate-in fade-in-50 duration-700">
            {renderContent()}
        </Card>
    </div>
  );
}
