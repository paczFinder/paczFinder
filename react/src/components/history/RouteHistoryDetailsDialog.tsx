import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from "react";
import {
    Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
    DialogTitle, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from "@mui/material";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import DirectionsCarRoundedIcon from "@mui/icons-material/DirectionsCarRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import RouteMap, { type RouteMapStop } from "../map/RouteMap";
import CourierCell from "../CourierCell";
import type { CourierMap } from "../../api/courierApi";
import { getErrorMessage } from "../../api/authApi";
import { getDelivery, type Delivery } from "../../api/deliveryApi";
import {
    formatCalculatedAt, formatDistance, formatDuration, getRouteHistoryById,
    type RouteHistory, type RouteHistoryStop,
} from "../../api/historyApi";
import {
    compactSecondaryButtonSx, detailsLabelSx, detailsListSx, detailsRowSx, detailsValueSx,
    dialogActionsSx, dialogPaperSx, dialogTitleSx, helperTextSx,
    historySummaryIconSx, historySummaryLabelSx, historySummarySx, historySummaryTileSx,
    historySummaryValueSx, monoTextSx, mutedTextSx, sectionTitleSx, stateBoxSx,
    stopOrderBadgeSx, tableHeadCellSx,
} from "../../styles/AppStyle";

type RouteHistoryDetailsDialogProps = {
    historyId: number;
    preloaded?: RouteHistory;
    couriers: CourierMap;
    onClose: () => void;
};

type LocatedStop = RouteHistoryStop & { latitude: number; longitude: number };

const hasLocation = (stop: RouteHistoryStop): stop is LocatedStop =>
    stop.latitude !== null && stop.longitude !== null;

export default function RouteHistoryDetailsDialog({ historyId, preloaded, couriers, onClose }: RouteHistoryDetailsDialogProps) {
    const [history, setHistory] = useState<RouteHistory | null>(preloaded ?? null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (preloaded) return;
        let cancelled = false;
        getRouteHistoryById(historyId)
            .then((result) => {
                if (!cancelled) setHistory(result);
            })
            .catch((err: unknown) => {
                if (!cancelled) setError(getErrorMessage(err));
            });
        return () => {
            cancelled = true;
        };
    }, [historyId, preloaded]);

    const stops = useMemo(
        () => [...(history?.stops ?? [])].sort((a, b) => a.stopOrder - b.stopOrder),
        [history],
    );
    const locatedStops = useMemo(() => stops.filter(hasLocation), [stops]);
    // Pełne dane dostaw do dymków na mapie (wpis historii ma tylko ID, adres i współrzędne).
    // Dostawa, której nie da się pobrać (np. usunięta), ma w dymku tylko ID i adres.
    const deliveryIdsKey = useMemo(() => stops.map((s) => s.deliveryId).join(","), [stops]);
    const [deliveries, setDeliveries] = useState<ReadonlyMap<number, Delivery>>(new Map());

    useEffect(() => {
        if (!deliveryIdsKey) return;
        let cancelled = false;
        const ids = [...new Set(deliveryIdsKey.split(",").map(Number))];
        Promise.allSettled(ids.map((id) => getDelivery(id))).then((results) => {
            if (cancelled) return;
            const loaded = new Map<number, Delivery>();
            for (const result of results) {
                if (result.status === "fulfilled") loaded.set(result.value.id, result.value);
            }
            setDeliveries(loaded);
        });
        return () => {
            cancelled = true;
        };
    }, [deliveryIdsKey]);

    const mapStops = useMemo<RouteMapStop[]>(
        () => locatedStops.map((s) => ({
            deliveryId: s.deliveryId,
            order: s.stopOrder,
            address: s.address,
            latitude: s.latitude,
            longitude: s.longitude,
            delivery: deliveries.get(s.deliveryId) ?? null,
        })),
        [locatedStops, deliveries],
    );

    const summary: [string, ReactElement, string][] = history
        ? [
            ["Distance", <StraightenRoundedIcon sx={historySummaryIconSx()} />, formatDistance(history.totalDistanceM)],
            ["Driving", <DirectionsCarRoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.drivingTimeS)],
            ["Service", <Inventory2RoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.serviceTimeS)],
            ["Total time", <ScheduleRoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.totalTimeS)],
        ]
        : [];

    const rows: [string, ReactNode][] = history
        ? [
            ["History entry", `#${history.id}`],
            ["Trip", `#${history.tripId}`],
            ["Route plan", `#${history.sourceRoutePlanId}`],
            ["Calculated at", formatCalculatedAt(history.calculatedAt)],
            [
                "Courier",
                <CourierCell courierId={history.courierKeycloakId} couriers={couriers} emptyText="Not assigned" fullId inline />,
            ],
        ]
        : [];

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="md" slotProps={{ paper: { sx: dialogPaperSx() } }}>
            <DialogTitle sx={dialogTitleSx()}>
                Route history{history ? ` #${history.id}` : ""}
            </DialogTitle>

            <DialogContent>
                {error && <Alert severity="error">{error}</Alert>}

                {!error && !history && (
                    <Box sx={stateBoxSx()}>
                        <CircularProgress />
                    </Box>
                )}

                {history && (
                    <>
                        <Box sx={historySummarySx()}>
                            {summary.map(([label, icon, value]) => (
                                <Box key={label} sx={historySummaryTileSx()}>
                                    <Typography component="div" sx={historySummaryLabelSx()}>
                                        {icon}
                                        {label}
                                    </Typography>
                                    <Typography sx={historySummaryValueSx()}>{value}</Typography>
                                </Box>
                            ))}
                        </Box>

                        <Box sx={{ ...detailsListSx(), mt: 2 }}>
                            {rows.map(([label, value]) => (
                                <Box key={label} sx={detailsRowSx()}>
                                    <Typography sx={detailsLabelSx()}>{label}</Typography>
                                    <Box sx={detailsValueSx()}>{value}</Box>
                                </Box>
                            ))}
                        </Box>

                        <Typography sx={sectionTitleSx()}>Route</Typography>
                        {locatedStops.length === 0 ? (
                            <Typography sx={helperTextSx()}>No coordinates saved for this route.</Typography>
                        ) : (
                            <RouteMap stops={mapStops} />
                        )}

                        <Typography sx={sectionTitleSx()}>Stops ({stops.length})</Typography>
                        {stops.length === 0 ? (
                            <Typography sx={helperTextSx()}>This snapshot has no stops.</Typography>
                        ) : (
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={tableHeadCellSx()}>Order</TableCell>
                                        <TableCell sx={tableHeadCellSx()}>Delivery</TableCell>
                                        <TableCell sx={tableHeadCellSx()}>Address</TableCell>
                                        <TableCell sx={tableHeadCellSx()} align="right">Coordinates</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {stops.map((stop) => (
                                        <TableRow key={stop.id}>
                                            <TableCell>
                                                <Box component="span" sx={stopOrderBadgeSx()}>{stop.stopOrder}</Box>
                                            </TableCell>
                                            <TableCell>#{stop.deliveryId}</TableCell>
                                            <TableCell>{stop.address}</TableCell>
                                            <TableCell align="right">
                                                {hasLocation(stop) ? (
                                                    <Box component="span" sx={monoTextSx()}>
                                                        {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                                                    </Box>
                                                ) : (
                                                    <Box component="span" sx={mutedTextSx()}>—</Box>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </>
                )}
            </DialogContent>

            <DialogActions sx={dialogActionsSx()}>
                <Button variant="outlined" onClick={onClose} sx={compactSecondaryButtonSx()}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}
