import { Box, Tooltip } from "@mui/material";
import type { CourierMap } from "../api/courierApi";
import CourierName from "./CourierName";
import { monoTextSx, mutedTextSx } from "../styles/AppStyle";

type CourierCellProps = {
    courierId: string | null;
    couriers: CourierMap;
    /** Tekst, gdy kurier nie jest przypisany. */
    emptyText?: string;
    /** Pełne ID zamiast skróconego, gdy kuriera nie ma na liście. */
    fullId?: boolean;
    /** Email po prawej zamiast pod imieniem i nazwiskiem. */
    inline?: boolean;
};

const shortId = (id: string): string => (id.length > 12 ? `${id.slice(0, 8)}…` : id);

/** Kurier jako imię i nazwisko z emailem; gdy nie ma go na liście — jego ID; gdy brak — emptyText. */
export default function CourierCell({
    courierId, couriers, emptyText = "—", fullId = false, inline = false,
}: CourierCellProps) {
    if (!courierId) {
        return <Box component="span" sx={mutedTextSx()}>{emptyText}</Box>;
    }

    const courier = couriers.get(courierId);
    if (courier) {
        return <CourierName courier={courier} inline={inline} />;
    }

    return fullId ? (
        <Box component="span" sx={monoTextSx()}>{courierId}</Box>
    ) : (
        <Tooltip title={courierId}>
            <Box component="span" sx={monoTextSx()}>{shortId(courierId)}</Box>
        </Tooltip>
    );
}
