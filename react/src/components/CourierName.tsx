import { Box } from "@mui/material";
import type { Courier } from "../api/courierApi";

type CourierNameProps = {
    courier: Courier;
    /** true: email w nawiasie po prawej, w tej samej linii; domyślnie email pod imieniem i nazwiskiem. */
    inline?: boolean;
};

/** Imię i nazwisko kuriera oraz email (oba zwykłym, czarnym tekstem). */
export default function CourierName({ courier, inline = false }: CourierNameProps) {
    return (
        <Box sx={inline ? { display: "flex", flexWrap: "wrap", columnGap: 1.5 } : undefined}>
            <Box>{courier.name} {courier.surname}</Box>
            <Box>{inline ? `(${courier.email})` : courier.email}</Box>
        </Box>
    );
}
