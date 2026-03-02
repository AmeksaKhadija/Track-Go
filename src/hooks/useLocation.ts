import { useEffect, useState } from "react";
import * as Location from "expo-location";
import type { Coordinates } from "../types";

interface UseLocationResult {
  location: Coordinates | null;
  error: string | null;
  isLoading: boolean;
  refreshLocation: () => Promise<void>;
}

export function useCurrentLocation(): UseLocationResult {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function getLocation() {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permission de localisation refusée");
        setIsLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
      setError(null);
    } catch {
      setError("Impossible d'obtenir la localisation");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getLocation();
  }, []);

  return {
    location,
    error,
    isLoading,
    refreshLocation: getLocation,
  };
}
