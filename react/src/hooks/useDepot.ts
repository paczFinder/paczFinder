import { useEffect, useState } from "react";
import { getDepot } from "../api/optimizationApi";

type DepotLocation = [number, number];

// Magazyn pobierany raz na sesję strony — wszystkie mapy korzystają z tego samego wyniku.
let cached: DepotLocation | null = null;
let pending: Promise<DepotLocation> | null = null;

const loadDepot = (): Promise<DepotLocation> => {
    pending ??= getDepot()
        .then((result): DepotLocation => {
            cached = [result.latitude, result.longitude];
            return cached;
        })
        .catch((err: unknown) => {
            pending = null; // przy błędzie spróbuj ponownie przy następnej mapie
            throw err;
        });
    return pending;
};

/** Magazyn z backendu (GET /optimization/depot) jako [lat, lon]; null, dopóki się nie wczyta (albo gdy się nie uda). */
export function useDepot(): DepotLocation | null {
    const [depot, setDepot] = useState<DepotLocation | null>(cached);

    useEffect(() => {
        if (cached) return;
        let cancelled = false;
        loadDepot()
            .then((result) => {
                if (!cancelled) setDepot(result);
            })
            .catch(() => {
                // bez magazynu trasa na mapie łączy tylko dostawy
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return depot;
}
