import {
  Autocomplete,
  Box,
  Grid,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs, { Dayjs } from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { PrimaryButton } from "../../../components";
import { useListLocations } from "../hooks";
import type { LocationDto } from "../../../types";
import { useRentalStore } from "../stores";

export const RentalSearchForm: React.FC = () => {
  const navigate = useNavigate();
  const {
    pickup: storedPickup,
    dropoff: storedDropoff,
    getPickupAt,
    getDropoffAt,
    setSearchCriteria,
    nextStep,
  } = useRentalStore();
  const { data: locations, isLoading, isError } = useListLocations();

  const [pickup, setPickup] = useState<LocationDto | null>(storedPickup);
  const [dropoff, setDropoff] = useState<LocationDto | null>(storedDropoff);

  const [pickupAt, setPickupAt] = useState<Dayjs | null>(
    getPickupAt() ?? dayjs().add(1, "hour")
  );
  const [dropoffAt, setDropoffAt] = useState<Dayjs | null>(
    getDropoffAt() ?? dayjs().add(25, "hour")
  );

  useEffect(() => {
    if (locations && locations.length > 0) {
      if (!storedPickup && !pickup) {
        setPickup(locations[0]);
      }
      if (!storedDropoff && !dropoff && locations.length > 1) {
        setDropoff(locations[1]);
      }
    }
  }, [locations, storedPickup, storedDropoff, pickup, dropoff]);

  useEffect(() => {
    if (storedPickup) {
      setPickup(storedPickup);
    }

    if (storedDropoff) {
      setDropoff(storedDropoff);
    }

    const storedPickupAt = getPickupAt();
    const storedDropoffAt = getDropoffAt();

    if (storedPickupAt) {
      setPickupAt(storedPickupAt);
    }

    if (storedDropoffAt) {
      setDropoffAt(storedDropoffAt);
    }
  }, [storedPickup, storedDropoff, getPickupAt, getDropoffAt]);

  const handlePickupChange = (value: Dayjs | null) => {
    setPickupAt(value);
    if (value && dropoffAt && dropoffAt.isBefore(value)) {
      setDropoffAt(value.add(1, "hour"));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setSearchCriteria({
      pickup,
      dropoff,
      pickupAt,
      dropoffAt,
    });

    nextStep();
    navigate("/rent/select-car");
  };

  return (
    <Box
      sx={{
        display: "grid",
        placeItems: "center",
        p: { xs: 2, sm: 4 },
        overflow: "hidden",
      }}
    >
      <Paper
        elevation={2}
        sx={{
          width: "100%",
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: { xs: 3, sm: 5 } }}>
          <Typography variant="h6" fontWeight={800} gutterBottom>
            Find your ride
          </Typography>
          <Box sx={{ mb: 1 }}>
            <Typography variant="body1">
              Pick locations and dates to see available cars.
            </Typography>
          </Box>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              sx={{ pt: 3 }}
            >
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  {isLoading ? (
                    <Skeleton
                      variant="rectangular"
                      height={40}
                      sx={{ borderRadius: 1 }}
                    />
                  ) : (
                    <Autocomplete
                      options={locations ?? []}
                      value={pickup}
                      onChange={(_, v) => setPickup(v)}
                      getOptionLabel={(o) => o.name}
                      isOptionEqualToValue={(o, v) => o.name === v.name}
                      groupBy={(o) => o.city}
                      renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                          <Box>
                            <Typography variant="body2">
                              {option.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {option.addressLine}
                            </Typography>
                          </Box>
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Pick-up location"
                          placeholder="Search city..."
                          size="small"
                          error={isError}
                          helperText={isError ? "Failed to load locations" : ""}
                        />
                      )}
                    />
                  )}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {isLoading ? (
                    <Skeleton
                      variant="rectangular"
                      height={40}
                      sx={{ borderRadius: 1 }}
                    />
                  ) : (
                    <Autocomplete
                      options={locations ?? []}
                      value={dropoff}
                      onChange={(_, v) => setDropoff(v)}
                      getOptionLabel={(o) => o.name}
                      isOptionEqualToValue={(o, v) => o.name === v.name}
                      groupBy={(o) => o.city}
                      disabled={isError}
                      renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                          <Box>
                            <Typography variant="body2">
                              {option.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {option.addressLine}
                            </Typography>
                          </Box>
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Drop-off location"
                          placeholder="Search city..."
                          size="small"
                          error={isError}
                          helperText={isError ? "Failed to load locations" : ""}
                        />
                      )}
                    />
                  )}
                </Grid>
              </Grid>
              <Grid container spacing={2} sx={{ pt: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <DateTimePicker
                    label="Pick-up date & time"
                    value={pickupAt}
                    onChange={handlePickupChange}
                    ampm={false}
                    minDateTime={dayjs()}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        helperText: "Select when you will pick up the car",
                        size: "small",
                      },
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <DateTimePicker
                    label="Drop-off date & time"
                    value={dropoffAt}
                    onChange={(v) => setDropoffAt(v)}
                    minDateTime={pickupAt ?? undefined}
                    ampm={false}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        error: Boolean(
                          pickupAt && dropoffAt && dropoffAt.isBefore(pickupAt)
                        ),
                        helperText:
                          pickupAt && dropoffAt && dropoffAt.isBefore(pickupAt)
                            ? "Drop-off must be after pick-up"
                            : "Select when you will return the car",
                      },
                    }}
                  />
                </Grid>
              </Grid>
              <Box sx={{ display: "flex", mt: 3 }}>
                <PrimaryButton
                  type="submit"
                  sx={{ ml: "auto" }}
                  disabled={isLoading || isError || !pickup || !dropoff}
                >
                  Find cars
                </PrimaryButton>
              </Box>
            </Box>
          </LocalizationProvider>
        </Box>
      </Paper>
    </Box>
  );
};
