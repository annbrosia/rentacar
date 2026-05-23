import {
  Groups2,
  LocalGasStation,
  Settings,
  EvStation,
} from "@mui/icons-material";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { PrimaryButton } from "./PrimaryButton";
import type { CarDisplayDto } from "../types";

export interface CarCardProps {
  car: CarDisplayDto;
  onSelect: (car: CarDisplayDto) => void;
  ctaLabel: string;
}

export const CarCard: React.FC<CarCardProps> = ({
  car,
  onSelect,
  ctaLabel,
}) => {
  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        borderColor: "divider",
        minWidth: 300,
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>
          {car.make} {car.model}
        </Typography>
        <Box
          sx={(theme) => ({
            height: 2,
            bgcolor: theme.palette.primary.main,
            opacity: 0.6,
            borderRadius: 1,
            mb: 1.5,
          })}
        />

        <CardMedia
          component="img"
          image={car.imageUrl}
          alt={car.model}
          sx={{
            width: "100%",
            maxWidth: 520,
            mx: "auto",
            objectFit: "contain",
            my: 2,
          }}
        />
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{ mb: 2, flexWrap: "wrap" }}
        >
          <Chip
            icon={<Groups2 fontSize="small" />}
            label={car.seats}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          />
          <Chip
            icon={<Settings fontSize="small" />}
            label={car.transmission === "AUTOMATIC" ? "A/T" : "M/T"}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          />
          <Chip
            icon={
              car.fuelType === "ELECTRIC" ? (
                <EvStation fontSize="small" />
              ) : car.fuelType === "HYBRID" ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <LocalGasStation fontSize="small" />
                  <EvStation fontSize="small" />
                </Stack>
              ) : (
                <LocalGasStation fontSize="small" />
              )
            }
            label={
              car.fuelType === "ELECTRIC"
                ? "Electric"
                : car.fuelType === "HYBRID"
                ? "Hybrid"
                : car.fuelType.charAt(0).toUpperCase() +
                  car.fuelType.slice(1).toLowerCase()
            }
            color={
              car.fuelType === "ELECTRIC" || car.fuelType === "HYBRID"
                ? "success"
                : "default"
            }
            variant={car.fuelType === "ELECTRIC" ? "filled" : "outlined"}
            sx={{ borderRadius: 2 }}
          />
        </Stack>
        <Divider sx={{ my: 1.5 }} />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", sm: "center" }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h5" fontWeight={800} lineHeight={1.2}>
              {car.dailyRentalPrice}
              {" € "}
              <Typography component="span" variant="body2">
                / day
              </Typography>
            </Typography>
          </Box>
          <PrimaryButton onClick={() => onSelect(car)} sx={{ minWidth: 180 }}>
            {ctaLabel}
          </PrimaryButton>
        </Stack>
      </CardContent>
    </Card>
  );
};
