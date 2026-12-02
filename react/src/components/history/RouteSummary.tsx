import type { ReactElement } from "react";
import { Box, Typography } from "@mui/material";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import DirectionsCarRoundedIcon from "@mui/icons-material/DirectionsCarRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import { formatDistance, formatDuration, type RouteHistory } from "../../api/historyApi";
import {
    historySummaryIconSx, historySummaryLabelSx, historySummarySx, historySummaryTileSx, historySummaryValueSx,
} from "../../styles/AppStyle";

/** Kafelki z wyliczonymi danymi trasy: dystans, czas jazdy, czas obsługi i czas całkowity. */
export default function RouteSummary({ history }: { history: RouteHistory }) {
    const summary: [string, ReactElement, string][] = [
        ["Distance", <StraightenRoundedIcon sx={historySummaryIconSx()} />, formatDistance(history.totalDistanceM)],
        ["Driving", <DirectionsCarRoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.drivingTimeS)],
        ["Service", <Inventory2RoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.serviceTimeS)],
        ["Total time", <ScheduleRoundedIcon sx={historySummaryIconSx()} />, formatDuration(history.totalTimeS)],
    ];

    return (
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
    );
}
