
"use client";

import { useState } from 'react';
import { LoaderCircle, MapPin, Sparkles, Sprout, Sun, CloudRain, Droplets, FlaskConical, Thermometer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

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
    const response = await fetch(`httpshttps://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,precipitation,relative_humidity_2m`);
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
    } else if (temp < 20 && humidity < 50) {
        crops = ["Wheat 🌾", "Barley 🌿", "Mustard 🌻"];
        reason += "Cool and dry weather suits wheat and mustard.";
    } else if (temp > 30 && ph > 7.5) {
        crops = ["Cotton 👕", "Millet 🌾", "Pulses 🫘"];
        reason += "Hot and dry with alkaline soil suits cotton and pulses.";
    } else if (rain < 40 && humidity < 50) {
        crops = ["Groundnut 🥜", "Sunflower 🌻", "Bajra 🌾"];
        reason += "Low rainfall region favors drought-tolerant crops.";
    } else if (ph < 6 && humidity > 60) {
        crops = ["Tea 🍃", "Potato 🥔", "Pineapple 🍍"];
        reason += "Acidic soil and humid weather suit tea and potatoes.";
    } else {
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

  const SoilTextureTriangle = ({ sand, silt, clay }: { sand: number; silt: number; clay: number }) => {
    const total = sand + silt + clay;
    if (total === 0) {
      return (
        <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
          Not enough data for texture analysis.
        </div>
      );
    }
  
    const sandP = (sand / total);
    const siltP = (silt / total);
    const clayP = (clay / total);
  
    const x = 50 + siltP * 50 - sandP * 50;
    const y = 86.6 - clayP * 86.6;
  
    return (
        <div className='relative w-full max-w-[250px] mx-auto'>
            <svg viewBox="0 0 100 90" className="w-full h-auto">
                <polygon points="50,0 100,86.6 0,86.6" fill="hsl(var(--muted))" stroke="hsl(var(--border))" />
                <text x="50" y="90" textAnchor="middle" fontSize="5" fill="hsl(var(--muted-foreground))">Sand %</text>
                <text x="3" y="5" textAnchor="start" transform="rotate(-60 5 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Clay %</text>
                <text x="97" y="5" textAnchor="end" transform="rotate(60 95 10)" fontSize="5" fill="hsl(var(--muted-foreground))">Silt %</text>
                {total > 0 && !isNaN(x) && !isNaN(y) && <circle cx={x} cy={y} r="2" fill="hsl(var(--primary))" />}
            </svg>
        </div>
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
          const sand = soilData.properties.sand?.M?.sl1?.mean ?? 0;
          const silt = soilData.properties.silt?.M?.sl1?.mean ?? 0;
          const clay = soilData.properties.clay?.M?.sl1?.mean ?? 0;
          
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
                            <CardTitle className='text-xl text-primary flex items-center'><Sun className="mr-2 h-5 w-5 text-amber-500" /> Current Weather</CardTitle>
                        </CardHeader>
                        <CardContent className='grid grid-cols-3 gap-6 text-center'>
                             <div className="space-y-1">
                                <Thermometer className='mx-auto h-6 w-6 mb-1 text-red-500' />
                                <p className='font-bold text-lg'>{temperature.toFixed(1)}°C</p>
                                <p className='text-sm text-muted-foreground'>Temperature</p>
                            </div>
                            <div className="space-y-1">
                                <Droplets className='mx-auto h-6 w-6 mb-1 text-blue-500' />
                                <p className='font-bold text-lg'>{humidity.toFixed(0)}%</p>
                                <p className='text-sm text-muted-foreground'>Humidity</p>
                            </div>
                            <div className="space-y-1">
                                <CloudRain className='mx-auto h-6 w-6 mb-1 text-gray-500' />
                                <p className='font-bold text-lg'>{precipitation.toFixed(1)} mm</p>
                                <p className='text-sm text-muted-foreground'>Rainfall</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary flex items-center'><FlaskConical className="mr-2 h-5 w-5 text-indigo-500" /> Soil Data (Surface)</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="font-bold text-lg">{ph.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">pH</p>
                            </div>
                             <div>
                                <p className="font-bold text-lg">{nitrogen.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">Nitrogen (g/kg)</p>
                            </div>
                            <div>
                                <p className="font-bold text-lg">{organicCarbon.toFixed(2)}</p>
                                <p className="text-sm text-muted-foreground">Organic Carbon (g/kg)</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className='text-xl text-primary'>Soil Texture</CardTitle>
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
                        <CardContent className="space-y-4">
                            {suggestions.crops.map((crop, index) => (
                                <div key={index} className='p-4 bg-muted/50 rounded-lg border'>
                                    <p className='font-semibold flex items-center text-lg'><Sprout className='h-5 w-5 mr-3 text-primary/80'/>{crop}</p>
                                </div>
                            ))}
                             <div className='p-4 bg-muted/50 rounded-lg border'>
                                <p className='font-semibold flex items-center text-lg'>Reason</p>
                                <p className='text-sm text-foreground/80 mt-2'>{suggestions.reason}</p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                  <Alert>
                      <AlertTitle>No Suggestions Available</AlertTitle>
                      <AlertDescription>Could not generate crop suggestions at this time.</AlertDescription>
                  </Alert>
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
      case 'initial':
      default:
        return (
            <div className="text-center p-8 min-h-[400px] flex flex-col justify-center items-center">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Smart Cultivation Advisor</CardTitle>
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
    <div className="container mx-auto p-4 sm:p-8">
        <Card className="max-w-4xl mx-auto my-8 animate-in fade-in-50 duration-700">
            {renderContent()}
        </Card>
    </div>
  );
}

    