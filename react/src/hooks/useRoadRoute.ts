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

/** Trasa po drogach z routing-service (POST /routing/route) dla punktów w podanej kolejności. */
export function useRoadRoute(stops: RouteMapStop[]): RoadRoute {
    const routeKey = useMemo(
        () => stops.map((s) => `${s.latitude},${s.longitude}`).join(";"),
        [stops],
    );

    const [result, setResult] = useState<RoadRouteResult | null>(null);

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
                if (!cancelled) setResult({ key: routeKey, line: toLatLngs(route), error: null });
            })
            .catch((err: unknown) => {
                if (!cancelled) setResult({ key: routeKey, line: [], error: getErrorMessage(err) });
            });
        return () => {
            cancelled = true;
        };
    }, [stops, routeKey]);

    const current = result?.key === routeKey ? result : null;
    return {
        line: current?.line ?? [],
        loading: stops.length > 1 && current === null,
        error: current?.error ?? null,
    };
}
