import { Box, Divider, Typography } from "@mui/material";
import { formatAddress, type Delivery } from "../../api/deliveryApi";
import { formatCoordinates } from "../../api/geocodingApi";
import { DeliverySizeChip, DeliveryStatusChip } from "../StatusChips";
import { mapPopupChipsSx, mapPopupDividerSx, mapPopupSx } from "../../styles/AppStyle";

export default function DeliveryPopupContent({ delivery }: { delivery: Delivery }) {
    return (
        <Box sx={mapPopupSx()}>
            <Typography variant="subtitle2">
                #{delivery.id} · {delivery.recipientName}
            </Typography>
            <Typography variant="body2">{delivery.recipientPhone}</Typography>
            <Divider sx={mapPopupDividerSx()} />
            <Typography variant="body2">{formatAddress(delivery)}</Typography>
            <Typography variant="body2">
                {formatCoordinates(delivery.latitude, delivery.longitude)}
            </Typography>
            <Box sx={mapPopupChipsSx()}>
                <DeliveryStatusChip status={delivery.status} />
                <DeliverySizeChip size={delivery.size} />
            </Box>
        </Box>
    );
}
