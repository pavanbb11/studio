
"use client";

import { useState, useEffect } from 'react';
import { LoaderCircle } from 'lucide-react';
import { Button } from './ui/button';

// A mock function to simulate API call
async function fetchSoilDetails() {
  // Replace with your actual API endpoint
  // const response = await fetch('YOUR_API_ENDPOINT_HERE');
  // const data = await response.json();
  // return data;

  // For now, returning mock data after a delay
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        ph: 6.8,
        nitrogen: 'Medium',
        phosphorus: 'High',
        potassium: 'Medium',
        moisture: '45%',
        recommendations: [
          'No immediate need for pH adjustment.',
          'Consider a low-nitrogen fertilizer for the next cycle.',
          'Excellent phosphorus levels for root development.'
        ]
      });
    }, 1500);
  });
}

export function SoilDetails() {
  const [soilData, setSoilData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getSoilData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchSoilDetails();
      setSoilData(data);
    } catch (err) {
      setError('Failed to fetch soil details. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getSoilData();
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-4">
          <LoaderCircle className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2">Fetching data...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center p-4">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="link" onClick={getSoilData}>Try again</Button>
        </div>
      )
    }

    if (soilData) {
      return (
        <div className="space-y-4 text-sm px-2">
          <div className="flex justify-between">
            <span className="font-semibold text-muted-foreground">pH Level:</span>
            <span>{soilData.ph}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-muted-foreground">Nitrogen:</span>
            <span>{soilData.nitrogen}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-muted-foreground">Phosphorus:</span>
            <span>{soilData.phosphorus}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-muted-foreground">Potassium:</span>
            <span>{soilData.potassium}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold text-muted-foreground">Moisture:</span>
            <span>{soilData.moisture}</span>
          </div>
          <div>
            <h4 className="font-semibold text-muted-foreground mb-2 mt-4">Recommendations:</h4>
            <ul className="list-disc list-inside space-y-1">
              {soilData.recommendations.map((rec: string, index: number) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    return null;
  }

  return (
    <div className="py-2">
      {renderContent()}
    </div>
  );
}
