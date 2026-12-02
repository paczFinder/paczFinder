import { useEffect, useState } from "react";
import { getCouriers, toCourierMap, type CourierMap } from "../api/courierApi";

const EMPTY: CourierMap = new Map();

/**
 * Kurierzy z auth-service (GET /api/users/couriers) jako mapa keycloakId -> kurier.
 * Gdy pobranie się nie uda, zwraca pustą mapę — widoki pokazują wtedy samo ID.
 */
export function useCouriers(): CourierMap {
    const [couriers, setCouriers] = useState<CourierMap>(EMPTY);

    useEffect(() => {
        let cancelled = false;
        getCouriers()
            .then((list) => {
                if (!cancelled) setCouriers(toCourierMap(list));
            })
            .catch(() => {
                // brak nazwisk nie blokuje widoku
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return couriers;
}
