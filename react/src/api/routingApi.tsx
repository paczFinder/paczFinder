import { apiRequest } from "./authApi";

/** Punkt w formacie routing-service (lat/lon, nie latitude/longitude). */
export interface RoutingPoint {
    id: string;
    lat: number;
    lon: number;
}

/** Odpowiedź POST /routing/route — geometria to GeoJSON LineString ze współrzędnymi [lon, lat]. */
export interface RoutingRouteResponse {
    totalDistanceMeters: number;
    totalDurationSeconds: number;
    geometry: {
        type: "LineString";
        coordinates: [number, number][];
    };
}

/** Wyznacza trasę po drogach dla punktów w podanej kolejności (przez gateway: /routing/**). */
export const getRoadRoute = (orderedPoints: RoutingPoint[]) =>
    apiRequest<RoutingRouteResponse>("/routing/route", {
        method: "POST",
        body: { orderedPoints },
    });

/** GeoJSON [lon, lat] -> Leaflet [lat, lon]. */
export const toLatLngs = (route: RoutingRouteResponse): [number, number][] =>
    route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
