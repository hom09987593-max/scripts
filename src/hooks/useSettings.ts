import { useState, useEffect } from "react";

export function useSettings() {
  const [apiKey, setApiKey] = useState<string>("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem("reels_api_key");
    if (storedKey) {
      setApiKey(storedKey);
    }
    setIsLoaded(true);
  }, []);

  const saveApiKey = (key: string) => {
    localStorage.setItem("reels_api_key", key);
    setApiKey(key);
  };

  const clearApiKey = () => {
    localStorage.removeItem("reels_api_key");
    setApiKey("");
  };

  return {
    apiKey,
    isLoaded,
    saveApiKey,
    clearApiKey
  };
}