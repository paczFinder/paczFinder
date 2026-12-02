import React, { useState } from "react";
import {
    Alert, Autocomplete, Box, Button, CircularProgress, Dialog, DialogActions,
    DialogContent, DialogContentText, DialogTitle, TextField,
} from "@mui/material";
import type { Vehicle } from "../../api/vehicleApi";
import { courierLabel, type Courier } from "../../api/courierApi";
import CourierName from "../CourierName";
import { getErrorMessage } from "../../api/authApi";
import { fieldSx, spinnerSx } from "../../styles/LoginStyle";
import {
    compactPrimaryButtonSx, compactSecondaryButtonSx, dialogActionsSx,
    dialogFormSx, dialogPaperSx, dialogTitleSx,
} from "../../styles/AppStyle";

type AssignCourierDialogProps = {
    vehicle: Vehicle;
    couriers: Courier[];
    onClose: () => void;
    onSubmit: (keycloakUserId: string) => Promise<void>;
};

export default function AssignCourierDialog({ vehicle, couriers, onClose, onSubmit }: AssignCourierDialogProps) {
    const [selected, setSelected] = useState<Courier | null>(null);
    const [touched, setTouched] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isValid = selected !== null;

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setTouched(true);
        if (!isValid || saving) return;

        setSaving(true);
        setError(null);
        try {
            await onSubmit(selected.keycloakId);
        } catch (err) {
            setError(getErrorMessage(err));
            setSaving(false);
        }
    };

    return (
        <Dialog
            open
            onClose={saving ? undefined : onClose}
            fullWidth
            maxWidth="xs"
            slotProps={{ paper: { sx: dialogPaperSx() } }}
        >
            <form noValidate onSubmit={handleSubmit}>
                <DialogTitle sx={dialogTitleSx()}>Assign courier</DialogTitle>

                <DialogContent sx={dialogFormSx()}>
                    <DialogContentText>
                        {vehicle.brand} {vehicle.model} ({vehicle.registrationNumber})
                    </DialogContentText>

                    {error && <Alert severity="error">{error}</Alert>}

                    <Autocomplete
                        options={couriers}
                        value={selected}
                        onChange={(_, value) => setSelected(value)}
                        getOptionLabel={courierLabel}
                        getOptionKey={(courier) => courier.keycloakId}
                        isOptionEqualToValue={(option, value) => option.keycloakId === value.keycloakId}
                        filterOptions={(options, { inputValue }) => {
                            const q = inputValue.trim().toLowerCase();
                            return q
                                ? options.filter((c) =>
                                    `${courierLabel(c)} ${c.email}`.toLowerCase().includes(q))
                                : options;
                        }}
                        disabled={saving}
                        noOptionsText={couriers.length === 0 ? "No couriers available" : "No matching couriers"}
                        renderOption={({ key, ...props }, courier) => (
                            <Box component="li" key={key} {...props}>
                                <CourierName courier={courier} />
                            </Box>
                        )}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Courier"
                                autoFocus
                                error={touched && !isValid}
                                helperText={touched && !isValid ? "Select a courier" : " "}
                                sx={fieldSx()}
                            />
                        )}
                    />
                </DialogContent>

                <DialogActions sx={dialogActionsSx()}>
                    <Button variant="outlined" onClick={onClose} disabled={saving} sx={compactSecondaryButtonSx()}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={saving || (touched && !isValid)}
                        sx={compactPrimaryButtonSx()}
                    >
                        {saving ? <CircularProgress size={22} sx={spinnerSx()} /> : "Save"}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
