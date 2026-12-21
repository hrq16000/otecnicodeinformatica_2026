import { useEffect, useState } from "react";
import { getGeoContext, subscribeGeo } from "@/lib/geoContext";

interface GeoData {
  city: string;
  region: string;
  isLoading: boolean;
  error: string | null;
}

export const CURITIBA_REGION_CITIES = [
  "Curitiba",
  "São José dos Pinhais",
  "Araucária",
  "Campo Largo",
  "Pinhais",
  "Colombo",
  "Almirante Tamandaré",
  "Fazenda Rio Grande",
  "Piraquara",
];

export const useGeolocation = (): GeoData => {
  const [geoData, setGeoData] = useState<GeoData>({
    city: "",
    region: "",
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const sync = () => {
      const context = getGeoContext();
      setGeoData({
        city: context?.city ?? "",
        region: context?.uf ?? context?.region ?? "",
        isLoading: false,
        error: null,
      });
    };
    sync();
    return subscribeGeo(sync);
  }, []);

  return geoData;
};
