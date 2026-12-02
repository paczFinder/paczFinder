import { useEffect, useMemo, useState } from "react";
import { getErrorMessage } from "../api/authApi";
import { getRoadRoute, toLatLngs } from "../api/routingApi";
import type { RouteMapStop } from "../components/map/RouteStopsLayer";

type RoadRouteResult = {
    key: string;
    line: [number, number][];
    error: string | null;
};

export type RoadRoute = {
    /** Trasa po drogach jako punkty [lat, lon]; pusta, dopóki się nie wczyta albo przy błędzie. */
    line: [number, number][];
    loading: boolean;
    error: string | null;
};

/**
 * Trasa po drogach z routing-service (POST /routing/route) dla punktów w podanej kolejności.
 * Z magazynem (depot) trasa zaczyna się i kończy w magazynie — tak jak liczy route-optimization-service.
 */
export function useRoadRoute(stops: RouteMapStop[], depot?: [number, number]): RoadRoute {
    const depotLat = depot?.[0];
    const depotLon = depot?.[1];
    const routeKey = useMemo(
        () => `${depotLat ?? ""},${depotLon ?? ""}|` + stops.map((s) => `${s.latitude},${s.longitude}`).join(";"),
        [stops, depotLat, depotLon],
    );

    const [result, setResult] = useState<RoadRouteResult | null>(null);

    useEffect(() => {
        const withDepot = depotLat !== undefined && depotLon !== undefined;
        if (stops.length < (withDepot ? 1 : 2)) return;
        let cancelled = false;
        const stopPoints = stops.map((s) => ({
            id: String(s.deliveryId),
            lat: s.latitude,
            lon: s.longitude,
        }));
        const depotPoint = withDepot ? [{ id: "depot", lat: depotLat, lon: depotLon }] : [];
        const orderedPoints = [...depotPoint, ...stopPoints, ...depotPoint];
        getRoadRoute(orderedPoints)
            .then((route) => {
                if (!cancelled) setResult({ key: routeKey, line: toLatLngs(route), error: null });
            })
            .catch((err: unknown) => {
                if (!cancelled) setResult({ key: routeKey, line: [], error: getErrorMessage(err) });
            });
        return () => {
            cancelled = true;
        };
    }, [stops, routeKey, depotLat, depotLon]);

    const current = result?.key === routeKey ? result : null;
    return {
        line: current?.line ?? [],
        loading: stops.length >= (depot ? 1 : 2) && current === null,
        error: current?.error ?? null,
    };
}
