"use client";

import { useState, useEffect, useCallback } from "react";
import { type DiagnosePlantOutput } from "@/ai/flows/diagnose-plant";

export type HistoryItem = {
  id: string;
  imageUrl: string;
  commonName: string;
  scientificName: string;
  description: string;
  careInstructions: string;
  diagnosis: DiagnosePlantOutput;
};


const HISTORY_STORAGE_KEY = "plantdoc-history";

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  const saveHistory = (newHistory: HistoryItem[]) => {
    try {
      setHistory(newHistory);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  };

  const addHistoryItem = useCallback(
    (item: HistoryItem) => {
      // Avoid adding duplicates based on image, but add to the top if re-identified
      setHistory((currentHistory) => {
        const updatedHistory = [item, ...currentHistory.filter(h => h.imageUrl !== item.imageUrl)];
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
        } catch (error) {
          console.error("Failed to save history to localStorage", error);
        }
        return updatedHistory;
      });
    },
    [] // This function doesn't need any dependencies from the hook's scope.
  );

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, []);

  return { history, addHistoryItem, clearHistory, isLoaded };
}
