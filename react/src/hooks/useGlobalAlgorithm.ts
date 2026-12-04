import { useSyncExternalStore } from "react";
import { ALGORITHMS, type OptimizationAlgorithm } from "../api/optimizationApi";

const STORAGE_KEY = "route_algorithm";
const CHANGE_EVENT = "route-algorithm-change";
const DEFAULT_ALGORITHM: OptimizationAlgorithm = "ANT_COLONY";

const isAlgorithm = (value: string | null): value is OptimizationAlgorithm =>
    ALGORITHMS.some((a) => a.value === value);

/** Globalnie wybrany algorytm (zapamiętany w przeglądarce), którym liczone są wszystkie trasy. */
export const getGlobalAlgorithm = (): OptimizationAlgorithm => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return isAlgorithm(stored) ? stored : DEFAULT_ALGORITHM;
    } catch {
        return DEFAULT_ALGORITHM;
    }
};

export const setGlobalAlgorithm = (algorithm: OptimizationAlgorithm): void => {
    try {
        localStorage.setItem(STORAGE_KEY, algorithm);
    } catch {
        // brak dostępu do localStorage — wybór działa do przeładowania strony
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
};

const subscribe = (onChange: () => void): (() => void) => {
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onChange); // zmiana w innej karcie
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onChange);
    };
};

/** Aktualny globalny algorytm; komponent odświeża się po jego zmianie (także na innej stronie/karcie). */
export function useGlobalAlgorithm(): OptimizationAlgorithm {
    return useSyncExternalStore(subscribe, getGlobalAlgorithm);
}
