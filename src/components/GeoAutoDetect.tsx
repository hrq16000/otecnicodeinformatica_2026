import { useEffect } from "react";
import { detectByIp } from "@/lib/geoContext";

/**
 * Silent, coarse city/UF suggestion only.
 * Defer background lookup until after the initial render. If a locality
 * field is opened sooner, that field starts the lookup on demand.
 */
export const GeoAutoDetect = () => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void detectByIp();
    }, 5000);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
};

export default GeoAutoDetect;
