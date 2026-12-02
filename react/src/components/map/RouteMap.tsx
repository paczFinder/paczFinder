import { useEffect } from "react";
import { Alert, Box, Typography } from "@mui/material";
import { latLngBounds } from "leaflet";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LodzBoundsLimiter from "./LodzBoundsLimiter";
import RouteStopsLayer, { type RouteMapStop } from "./RouteStopsLayer";
import { useRoadRoute } from "../../hooks/useRoadRoute";
import { LODZ_BOUNDS, LODZ_CENTER } from "../../utils/lodzArea";
import { helperTextSx, historyMapBoxSx } from "../../styles/AppStyle";

export type { RouteMapStop };

function FitToStops({ stops }: { stops: RouteMapStop[] }) {
    const map = useMap();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            map.invalidateSize();
            if (stops.length === 1) {
                map.setView([stops[0].latitude, stops[0].longitude], 15);
            } else if (stops.length > 1) {
                const bounds = latLngBounds(stops.map((s) => [s.latitude, s.longitude] as [number, number]));
                map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
            }
        }, 250);
        return () => window.clearTimeout(timer);
    }, [map, stops]);

    return null;
}

/**
 * Mapa z ponumerowanymi punktami i trasą po drogach z routing-service (POST /routing/route)
 * dla punktów w podanej kolejności.
 */
export default function RouteMap({ stops }: { stops: RouteMapStop[] }) {
    const route = useRoadRoute(stops);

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
                    <RouteStopsLayer stops={stops} line={route.line} />
                    <FitToStops stops={stops} />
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
