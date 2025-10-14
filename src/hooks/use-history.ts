"use client";

import { useState, useEffect, useCallback } from "react";
import { type IdentifyPlantFromImageOutput } from "@/ai/flows/identify-plant-from-image";
import { type DiagnosePlantOutput } from "@/ai/flows/diagnose-plant";

export type HistoryItem = IdentifyPlantFromImageOutput & {
  id: string;
  imageUrl: string;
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
      if (!isLoaded) return;
      // Avoid adding duplicates based on image, but add to the top if re-identified
      const updatedHistory = [item, ...history.filter(h => h.imageUrl !== item.imageUrl)];
      saveHistory(updatedHistory);
    },
    [history, isLoaded]
  );

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, []);

  return { history, addHistoryItem, clearHistory, isLoaded };
}
