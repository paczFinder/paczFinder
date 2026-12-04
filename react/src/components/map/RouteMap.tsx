import { useEffect } from "react";
import { Alert, Box, Typography } from "@mui/material";
import { latLngBounds } from "leaflet";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LodzBoundsLimiter from "./LodzBoundsLimiter";
import RouteStopsLayer, { type RouteMapStop } from "./RouteStopsLayer";
import { useRoadRoute } from "../../hooks/useRoadRoute";
import { useDepot } from "../../hooks/useDepot";
import { LODZ_BOUNDS, LODZ_CENTER } from "../../utils/lodzArea";
import { helperTextSx, historyMapBoxSx } from "../../styles/AppStyle";

export type { RouteMapStop };

function FitToStops({ stops, depot }: { stops: RouteMapStop[]; depot?: [number, number] }) {
    const map = useMap();
    const depotLat = depot?.[0];
    const depotLon = depot?.[1];

    useEffect(() => {
        const points: [number, number][] = stops.map((s) => [s.latitude, s.longitude]);
        if (depotLat !== undefined && depotLon !== undefined) points.push([depotLat, depotLon]);
        const timer = window.setTimeout(() => {
            map.invalidateSize();
            if (points.length === 1) {
                map.setView(points[0], 15);
            } else if (points.length > 1) {
                map.fitBounds(latLngBounds(points), { padding: [30, 30], maxZoom: 15 });
            }
        }, 250);
        return () => window.clearTimeout(timer);
    }, [map, stops, depotLat, depotLon]);

    return null;
}

/**
 * Mapa z ponumerowanymi punktami i trasą po drogach z routing-service (POST /routing/route)
 * dla punktów w podanej kolejności — od magazynu (z backendu) i z powrotem do niego.
 */
export default function RouteMap({ stops }: { stops: RouteMapStop[] }) {
    const depotLocation = useDepot();
    const depot = depotLocation && stops.length > 0 ? depotLocation : undefined;
    const route = useRoadRoute(stops, depot);

    return (
        <>
            <Box sx={historyMapBoxSx()}>
                <MapContainer
                    center={LODZ_CENTER}
                    zoom={12}
                    maxBounds={LODZ_BOUNDS}
                    maxBoundsViscosity={1}
                    scrollWheelZoom
                    style={{ height: "100%", width: "100%" }}
                >
                    <LodzBoundsLimiter />
                    <TileLayer
                        bounds={LODZ_BOUNDS}
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <RouteStopsLayer stops={stops} line={route.line} depot={depot} />
                    <FitToStops stops={stops} depot={depot} />
                </MapContainer>
            </Box>
            {route.loading && (
                <Typography sx={{ ...helperTextSx(), mt: 0.5 }}>Loading road route…</Typography>
            )}
            {route.error && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                    Could not load the road route: {route.error}
                </Alert>
            )}
        </>
    );
}
