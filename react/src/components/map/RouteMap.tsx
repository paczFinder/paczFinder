import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Typography } from "@mui/material";
import { divIcon, latLngBounds, type DivIcon } from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LodzBoundsLimiter from "./LodzBoundsLimiter";
import { getErrorMessage } from "../../api/authApi";
import { getRoadRoute, toLatLngs } from "../../api/routingApi";
import { LODZ_BOUNDS, LODZ_CENTER } from "../../utils/lodzArea";
import { helperTextSx, HISTORY_ROUTE_COLOR, historyMapBoxSx } from "../../styles/AppStyle";

/** Punkt trasy na mapie — w kolejności odwiedzania. */
export type RouteMapStop = {
    deliveryId: number;
    order: number;
    address: string;
    latitude: number;
    longitude: number;
};

type RoadRouteResult = {
    key: string;
    line: [number, number][];
    error: string | null;
};

const stopIcon = (order: number): DivIcon =>
    divIcon({
        className: "",
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -14],
        html: `<div style="width:26px;height:26px;border-radius:50%;background:${HISTORY_ROUTE_COLOR};
            color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);
            display:flex;align-items:center;justify-content:center;font:700 12px/1 sans-serif;">${order}</div>`,
    });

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
    const routeKey = useMemo(
        () => stops.map((s) => `${s.latitude},${s.longitude}`).join(";"),
        [stops],
    );

    const [roadRoute, setRoadRoute] = useState<RoadRouteResult | null>(null);

    useEffect(() => {
        if (stops.length < 2) return;
        let cancelled = false;
        const orderedPoints = stops.map((s) => ({
            id: String(s.deliveryId),
            lat: s.latitude,
            lon: s.longitude,
        }));
        getRoadRoute(orderedPoints)
            .then((route) => {
                if (!cancelled) setRoadRoute({ key: routeKey, line: toLatLngs(route), error: null });
            })
            .catch((err: unknown) => {
                if (!cancelled) setRoadRoute({ key: routeKey, line: [], error: getErrorMessage(err) });
            });
        return () => {
            cancelled = true;
        };
    }, [stops, routeKey]);

    const currentRoute = roadRoute?.key === routeKey ? roadRoute : null;
    const routeLoading = stops.length > 1 && currentRoute === null;
    const routeLine = currentRoute?.line ?? [];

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
                    {routeLine.length > 1 && (
                        <Polyline
                            positions={routeLine}
                            pathOptions={{ color: HISTORY_ROUTE_COLOR, weight: 4, opacity: 0.8 }}
                        />
                    )}
                    {stops.map((stop) => (
                        <Marker
                            key={`${stop.order}-${stop.deliveryId}`}
                            position={[stop.latitude, stop.longitude]}
                            icon={stopIcon(stop.order)}
                        >
                            <Popup>
                                <strong>Stop {stop.order}</strong> · delivery #{stop.deliveryId}
                                <br />
                                {stop.address}
                            </Popup>
                        </Marker>
                    ))}
                    <FitToStops stops={stops} />
                </MapContainer>
            </Box>
            {routeLoading && (
                <Typography sx={{ ...helperTextSx(), mt: 0.5 }}>Loading road route…</Typography>
            )}
            {currentRoute?.error && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                    Could not load the road route: {currentRoute.error}
                </Alert>
            )}
        </>
    );
}
