import { ApiError, apiRequest } from "./authApi";
import {
    deleteRouteHistory, getLatestTripRouteHistory, getTripRouteHistory, type RouteHistory,
} from "./historyApi";

export type OptimizationAlgorithm = "ANT_COLONY" | "SIMULATED_ANNEALING" | "BRUTE_FORCE";

export const ALGORITHMS: { value: OptimizationAlgorithm; label: string }[] = [
    { value: "ANT_COLONY", label: "Ant colony" },
    { value: "SIMULATED_ANNEALING", label: "Simulated annealing" },
    { value: "BRUTE_FORCE", label: "Brute force" },
];

/** Brute force sprawdza wszystkie kolejności (n!) — powyżej tej liczby dostaw liczyłby za długo. */
export const BRUTE_FORCE_MAX_DELIVERIES = 9;

/** Czytelna nazwa algorytmu (np. z wpisu historii); nieznana wartość zostaje bez zmian. */
export const algorithmLabel = (algorithm: string): string =>
    ALGORITHMS.find((a) => a.value === algorithm)?.label ?? algorithm;

export interface TripOptimizationResult {
    tripId: number;
    algorithm: OptimizationAlgorithm;
    criterion: "DISTANCE" | "TIME" | "FUEL";
    deliveryIdsInOrder: number[];
    totalDistanceMeters: number;
    totalDurationSeconds: number;
    fuelLiters: number;
    historyId: number | null;
}

export interface Depot {
    latitude: number;
    longitude: number;
}

/** GET /optimization/depot — magazyn z konfiguracji route-optimization-service. */
export const getDepot = () => apiRequest<Depot>("/optimization/depot");

/**
 * POST /optimization/trips/{tripId} — liczy kolejność dostaw kursu wybranym algorytmem
 * (start i powrót w magazynie z backendu) i zapisuje trasę w historii.
 */
export const optimizeTrip = (tripId: number, algorithm: OptimizationAlgorithm) =>
    apiRequest<TripOptimizationResult>(`/optimization/trips/${tripId}`, {
        method: "POST",
        body: {
            algorithm,
            criterion: "DISTANCE",
            fuelConsumptionLitersPer100km: 10,
        },
    });

// Obliczenia w toku (kurs + algorytm) — drugie wywołanie dostaje to samo zamiast liczyć i zapisywać podwójnie.
const inFlight = new Map<string, Promise<RouteHistory>>();

/**
 * Liczy trasę kursu algorytmem i zostawia w historii tylko to ostatnie wyliczenie
 * (starsze wpisy kursu są usuwane przez DELETE /history/routes/{id}).
 * Zwraca zapisany wpis historii: kolejność przystanków, dystans i czasy.
 */
export const recalculateTrip = (tripId: number, algorithm: OptimizationAlgorithm): Promise<RouteHistory> => {
    const key = `${tripId}|${algorithm}`;
    const running = inFlight.get(key);
    if (running) return running;

    const job = (async () => {
        const result = await optimizeTrip(tripId, algorithm);
        if (result.historyId === null) return getLatestTripRouteHistory(tripId);
        const entries = await getTripRouteHistory(tripId);
        await Promise.all(
            entries.filter((entry) => entry.id !== result.historyId).map((entry) => deleteRouteHistory(entry.id)),
        );
        return entries.find((entry) => entry.id === result.historyId) ?? getLatestTripRouteHistory(tripId);
    })().finally(() => inFlight.delete(key));

    inFlight.set(key, job);
    return job;
};

/**
 * Wyliczona trasa kursu: ostatni wpis historii (po każdej zmianie algorytmu wszystkie kursy są przeliczane),
 * a gdy go brak albo dostawy kursu się zmieniły — liczy od nowa (recalculateTrip).
 */
export const tripRoute = async (
    tripId: number,
    deliveryIds: number[],
    algorithm: OptimizationAlgorithm,
): Promise<RouteHistory> => {
    try {
        const latest = await getLatestTripRouteHistory(tripId);
        const stopIds = latest.stops.map((stop) => stop.deliveryId);
        const sameDeliveries = stopIds.length === deliveryIds.length && deliveryIds.every((id) => stopIds.includes(id));
        if (sameDeliveries) return latest;
    } catch (err) {
        if (!(err instanceof ApiError && err.status === 404)) throw err;
    }
    return recalculateTrip(tripId, algorithm);
};
