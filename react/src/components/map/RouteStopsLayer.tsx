import { divIcon, type DivIcon } from "leaflet";
import { Marker, Polyline, Popup } from "react-leaflet";
import { Box, Typography } from "@mui/material";
import type { Delivery } from "../../api/deliveryApi";
import DeliveryPopupContent from "./DeliveryPopupContent";
import { HISTORY_ROUTE_COLOR, mapPopupSx } from "../../styles/AppStyle";

/** Punkt trasy na mapie — w kolejności odwiedzania. */
export type RouteMapStop = {
    deliveryId: number;
    order: number;
    address: string;
    latitude: number;
    longitude: number;
    /** Pełne dane dostawy do dymka; bez nich dymek pokazuje tylko ID i adres. */
    delivery?: Delivery | null;
};

const stopIcon = (order: number): DivIcon =>
    divIcon({
        className: "",
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -14],
        html: `<div style="width:26px;height:26px;border-radius:50%;background:${HISTORY_ROUTE_COLOR};
            color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);
            display:flex;align-items:center;justify-content:center;font:700 12px/1 sans-serif;">${order}</div>`,
    });

const depotIcon: DivIcon = divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
    html: `<div style="width:28px;height:28px;border-radius:6px;background:#263238;color:#fff;
        border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);display:flex;align-items:center;
        justify-content:center;font:700 12px/1 sans-serif;">D</div>`,
});

type RouteStopsLayerProps = {
    stops: RouteMapStop[];
    /** Trasa po drogach [lat, lon] (z useRoadRoute). */
    line: [number, number][];
    /** Magazyn — start i koniec trasy; pokazywany osobnym znacznikiem. */
    depot?: [number, number];
};

/** Ponumerowane punkty i linia trasy — do wstawienia w dowolny MapContainer. */
export default function RouteStopsLayer({ stops, line, depot }: RouteStopsLayerProps) {
    return (
        <>
            {depot && (
                <Marker position={depot} icon={depotIcon}>
                    <Popup>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Depot</Typography>
                        <Typography variant="body2">Start and end of the route</Typography>
                    </Popup>
                </Marker>
            )}
            {line.length > 1 && (
                <Polyline positions={line} pathOptions={{ color: HISTORY_ROUTE_COLOR, weight: 4, opacity: 0.8 }} />
            )}
            {stops.map((stop) => (
                <Marker
                    key={`${stop.order}-${stop.deliveryId}`}
                    position={[stop.latitude, stop.longitude]}
                    icon={stopIcon(stop.order)}
                >
                    <Popup>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Stop {stop.order}</Typography>
                        {stop.delivery ? (
                            <DeliveryPopupContent delivery={stop.delivery} />
                        ) : (
                            <Box sx={mapPopupSx()}>
                                <Typography variant="subtitle2">#{stop.deliveryId}</Typography>
                                <Typography variant="body2">{stop.address}</Typography>
                            </Box>
                        )}
                    </Popup>
                </Marker>
            ))}
        </>
    );
}
