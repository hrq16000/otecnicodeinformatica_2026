/**
 * Legacy compatibility component.
 * Visitor location is resolved silently by GeoAutoDetect using coarse IP data.
 * Never request browser GPS because a section enters the viewport.
 */
export const GeolocationTrigger = () => null;

export default GeolocationTrigger;
