import { useEffect } from "react";
import { detectByIp } from "@/lib/geoContext";

/**
 * Silent, coarse city/UF suggestion only.
 * No GPS permission, coordinates, popup, timer or UI is triggered here.
 */
export const GeoAutoDetect = () => {
  useEffect(() => {
    void detectByIp();
  }, []);
  return null;
};

export default GeoAutoDetect;
