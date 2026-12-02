import { useEffect, useState } from "react";
import { Alert, Box, ToggleButton, ToggleButtonGroup, Typography, type SxProps, type Theme } from "@mui/material";
import { getErrorMessage } from "../api/authApi";
import { getTrips, type Trip } from "../api/tripApi";
import {
    ALGORITHMS, algorithmLabel, BRUTE_FORCE_MAX_DELIVERIES, recalculateTrip, type OptimizationAlgorithm,
} from "../api/optimizationApi";
import { setGlobalAlgorithm, useGlobalAlgorithm } from "../hooks/useGlobalAlgorithm";
import { bodyTextSx } from "../styles/AppStyle";

const FETCH_ALL_SIZE = 1000;

type AlgorithmSelectorProps = {
    /** Wywoływane na start i koniec przeliczania (np. żeby wstrzymać inne obliczenia). */
    onRecalculatingChange?: (running: boolean) => void;
    /** Wywoływane po przeliczeniu tras (np. żeby odświeżyć listę albo mapę). */
    onRecalculated?: () => void;
    sx?: SxProps<Theme>;
};

/**
 * Przyciski globalnego algorytmu. Wybranie algorytmu (albo ponowne kliknięcie wybranego) przelicza nim trasy
 * wszystkich kursów z dostawami; w historii zostaje tylko ostatnie wyliczenie każdego kursu.
 */
export default function AlgorithmSelector({ onRecalculatingChange, onRecalculated, sx }: AlgorithmSelectorProps) {
    const algorithm = useGlobalAlgorithm();
    const [trips, setTrips] = useState<Trip[] | null>(null);
    const [recalc, setRecalc] = useState<{ done: number; total: number } | null>(null);
    const [message, setMessage] = useState<{ severity: "success" | "error"; text: string } | null>(null);

    useEffect(() => {
        let cancelled = false;
        getTrips(0, FETCH_ALL_SIZE)
            .then((page) => {
                if (!cancelled) setTrips(page.content);
            })
            .catch((e: unknown) => {
                if (!cancelled) setMessage({ severity: "error", text: getErrorMessage(e) });
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const bruteForceTooBig = (trips ?? []).some((trip) => trip.deliveryCount > BRUTE_FORCE_MAX_DELIVERIES);

    const recalculateAll = async (chosen: OptimizationAlgorithm): Promise<void> => {
        if (recalc) return;
        setGlobalAlgorithm(chosen);
        setMessage(null);
        onRecalculatingChange?.(true);

        const failed: string[] = [];
        try {
            // świeża lista kursów, żeby objąć też te dodane po wejściu na stronę
            const page = await getTrips(0, FETCH_ALL_SIZE);
            setTrips(page.content);
            const targets = page.content.filter((trip) => trip.deliveryCount > 0);
            setRecalc({ done: 0, total: targets.length });
            for (const [index, trip] of targets.entries()) {
                try {
                    await recalculateTrip(trip.id, chosen);
                } catch (e) {
                    failed.push(`#${trip.id}: ${getErrorMessage(e)}`);
                }
                setRecalc({ done: index + 1, total: targets.length });
            }
            setMessage(failed.length > 0
                ? { severity: "error", text: `Could not recalculate ${failed.length} of ${targets.length} trips — ${failed.join("; ")}` }
                : { severity: "success", text: `Routes of ${targets.length} trips recalculated with ${algorithmLabel(chosen)}.` });
        } catch (e) {
            setMessage({ severity: "error", text: getErrorMessage(e) });
        } finally {
            setRecalc(null);
            onRecalculatingChange?.(false);
            onRecalculated?.();
        }
    };

    return (
        <Box sx={[{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}>
            <ToggleButtonGroup
                exclusive
                size="small"
                color="primary"
                value={algorithm}
                disabled={trips === null || recalc !== null}
                // kliknięcie już wybranego algorytmu daje null — wtedy przeliczamy wszystko ponownie tym samym
                onChange={(_, value: OptimizationAlgorithm | null) => {
                    void recalculateAll(value ?? algorithm);
                }}
            >
                {ALGORITHMS.map((item) => (
                    <ToggleButton
                        key={item.value}
                        value={item.value}
                        disabled={item.value === "BRUTE_FORCE" && bruteForceTooBig}
                    >
                        {item.label}
                    </ToggleButton>
                ))}
            </ToggleButtonGroup>

            {bruteForceTooBig && (
                <Typography sx={bodyTextSx()}>
                    Brute force is available when every trip has at most {BRUTE_FORCE_MAX_DELIVERIES} deliveries.
                </Typography>
            )}
            {recalc && (
                <Typography sx={bodyTextSx()}>
                    Recalculating routes with {algorithmLabel(algorithm)}… {recalc.done} / {recalc.total}
                </Typography>
            )}
            {message && <Alert severity={message.severity}>{message.text}</Alert>}
        </Box>
    );
}
