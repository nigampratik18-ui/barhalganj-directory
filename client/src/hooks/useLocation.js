// client/src/hooks/useLocation.js
// PHASE 4: Asks the browser for the user's location ("Allow Location?").
// Returns { coords, status, requestLocation } so any page can trigger/use it.

import { useState, useCallback } from "react";

export function useLocation() {
  const [coords, setCoords] = useState(null); // { lat, lng }
  const [status, setStatus] = useState("idle"); // idle | requesting | granted | denied | unsupported

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }

    setStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setStatus("granted");
      },
      () => {
        setStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  return { coords, status, requestLocation };
}
