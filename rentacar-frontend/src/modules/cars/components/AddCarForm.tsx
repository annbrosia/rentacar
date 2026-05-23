import { number, object, string } from "yup";
import type { CreateCarRequest } from "../hooks";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useListLocations } from "../../rent/hooks";
import { MenuItem, Stack, TextField } from "@mui/material";
import { forwardRef, useImperativeHandle } from "react";

export interface AddCarFormProps {
  onSubmit: (data: CreateCarRequest) => void;
}

// SSDF [PW.1]: client-side validation to reduce malformed input before sending to backend
const schema = object({
  vin: string().required("VIN is required").min(5, "VIN is too short"),
  plate: string()
    .required("License plate is required")
    .max(16, "Max 16 characters"),
  make: string().required("Make is required"),
  model: string().required("Model is required"),
  year: number()
    .typeError("Year must be a number")
    .required("Year is required")
    .min(1980, "Year too old")
    .max(2100, "Year invalid"),
  seats: number()
    .typeError("Seats must be a number")
    .required("Seats is required")
    .min(2, "Min 2 seats")
    .max(5, "Max 5 seats"),
  transmission: string()
    .oneOf(["AUTOMATIC", "MANUAL"], "Invalid transmission")
    .required("Transmission is required"),
  fuelType: string()
    .oneOf(["GASOLINE", "DIESEL", "ELECTRIC", "HYBRID"], "Invalid fuel type")
    .required("Fuel type is required"),
  dailyRentalPrice: number()
    .typeError("Rate must be a number")
    .required("Rate is required")
    .min(0, "Must be >= 0"),
  currentLocationId: string().required("Location is required"),
  imageUrl: string()
    .required("Image URL is required")
    .url("Must be a valid URL"),
});

export interface AddCarFormRef {
  reset: () => void;
}

export const AddCarForm = forwardRef<AddCarFormRef, AddCarFormProps>(
  ({ onSubmit }, ref) => {
    const {
      register,
      handleSubmit,
      reset,
      formState: { errors },
    } = useForm<CreateCarRequest>({
      resolver: yupResolver(schema),
      mode: "onChange",
      defaultValues: {
        vin: "",
        plate: "",
        make: "",
        model: "",
        year: new Date().getFullYear(),
        seats: 5,
        transmission: "AUTOMATIC",
        fuelType: "GASOLINE",
        dailyRentalPrice: 0,
        currentLocationId: "",
        imageUrl: "",
      },
    });

    const { data: locations } = useListLocations();

    useImperativeHandle(ref, () => ({
      reset: () => reset(),
    }));

    return (
      <form onSubmit={handleSubmit(onSubmit)} noValidate id="add-car-form">
        <Stack spacing={2}>
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="VIN"
                size="small"
                placeholder="e.g., WVWZZZ1KZ6W000001"
                fullWidth
                error={!!errors.vin}
                helperText={errors.vin?.message || ""}
                {...register("vin")}
              />
              <TextField
                label="License plate"
                size="small"
                placeholder="e.g., BG-123-XY"
                fullWidth
                error={!!errors.plate}
                helperText={errors.plate?.message || ""}
                {...register("plate")}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Make"
                size="small"
                placeholder="e.g., Volkswagen"
                fullWidth
                error={!!errors.make}
                helperText={errors.make?.message || ""}
                {...register("make")}
              />
              <TextField
                label="Model"
                size="small"
                placeholder="e.g., Golf 1.5 TSI"
                fullWidth
                error={!!errors.model}
                helperText={errors.model?.message || ""}
                {...register("model")}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Year"
                size="small"
                type="number"
                inputProps={{ min: 1980, max: 2100, step: 1 }}
                fullWidth
                error={!!errors.year}
                helperText={errors.year?.message || ""}
                {...register("year")}
              />
              <TextField
                label="Seats"
                size="small"
                type="number"
                inputProps={{ min: 2, max: 5, step: 1 }}
                fullWidth
                error={!!errors.seats}
                helperText={errors.seats?.message || ""}
                {...register("seats")}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Transmission"
                size="small"
                select
                fullWidth
                error={!!errors.transmission}
                helperText={errors.transmission?.message || ""}
                {...register("transmission")}
              >
                <MenuItem value="AUTOMATIC">Automatic (A/T)</MenuItem>
                <MenuItem value="MANUAL">Manuel (M/T)</MenuItem>
              </TextField>
              <TextField
                label="Fuel type"
                size="small"
                select
                fullWidth
                error={!!errors.fuelType}
                helperText={errors.fuelType?.message || ""}
                {...register("fuelType")}
              >
                <MenuItem value="GASOLINE">Gasoline</MenuItem>
                <MenuItem value="DIESEL">Diesel</MenuItem>
                <MenuItem value="ELECTRIC">Electric</MenuItem>
                <MenuItem value="HYBRID">Hybrid</MenuItem>
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                size="small"
                label="Rate / day (€)"
                type="number"
                inputProps={{ min: 0, step: 1 }}
                error={!!errors.dailyRentalPrice}
                helperText={errors.dailyRentalPrice?.message || ""}
                {...register("dailyRentalPrice")}
              />
              <TextField
                label="Location"
                size="small"
                select
                fullWidth
                error={!!errors.currentLocationId}
                helperText={errors.currentLocationId?.message || ""}
                {...register("currentLocationId")}
              >
                {(locations ?? []).map((loc) => (
                  <MenuItem key={loc.id} value={loc.id}>
                    {loc.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              size="small"
              label="Image URL"
              placeholder="e.g., https://cdn.example.com/cars/golf.png"
              error={!!errors.imageUrl}
              helperText={errors.imageUrl?.message || ""}
              {...register("imageUrl")}
            />
          </Stack>
        </Stack>
      </form>
    );
  }
);
