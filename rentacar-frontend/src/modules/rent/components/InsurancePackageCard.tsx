import { Cancel, CheckCircle, Star } from "@mui/icons-material";
import {
  Box,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { PrimaryButton } from "../../../components";
import type { InsuranceDto, InsuranceFeatureDto } from "../../../types";

export interface InsurancePackageCardProps {
  pkg: InsuranceDto;
  onSelect: (insurance: InsuranceDto) => void;
  ctaLabel: string;
  rentalDays: number;
}

export function isFeatureIncluded(feature: InsuranceFeatureDto): boolean {
  switch (feature.type) {
    case "BOOLEAN":
      return feature.value.toLowerCase() === "true";
    case "INTEGER":
      const numValue = parseInt(feature.value, 10);
      if (feature.label.toLocaleLowerCase().includes("zero")) {
        return numValue === 0;
      }
      return !isNaN(numValue);
    default:
      return false;
  }
}

export const InsurancePackageCard: React.FC<InsurancePackageCardProps> = ({
  pkg,
  ctaLabel,
  rentalDays,
  onSelect,
}) => {
  const total = +pkg.pricePerDay * Math.max(1, rentalDays);

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        borderColor: "divider",
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <Typography variant="h6" fontWeight={800}>
            {pkg.name}
          </Typography>
          <Box sx={(theme) => ({ color: theme.palette.primary.main })}>
            {Array.from({
              length:
                pkg.plan === "BASIC" ? 1 : pkg.plan === "STANDARD" ? 2 : 3,
            }).map(() => (
              <Star fontSize="small" />
            ))}
          </Box>
        </Stack>
        <Box
          sx={(theme) => ({
            height: 2,
            bgcolor: theme.palette.primary.main,
            opacity: 0.6,
            borderRadius: 1,
            mb: 1.5,
          })}
        />
        <Stack spacing={1.25} sx={{ mb: 2 }}>
          {pkg.features.map((f, i) => (
            <Stack
              key={i}
              direction="row"
              spacing={1.2}
              alignItems="flex-start"
              sx={{ opacity: isFeatureIncluded(f) ? 1 : 0.4 }}
            >
              {isFeatureIncluded(f) ? (
                <CheckCircle fontSize="small" color="success" />
              ) : (
                <Cancel fontSize="small" color="disabled" />
              )}
              <Typography variant="body2">{f.label}</Typography>
            </Stack>
          ))}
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
              {pkg.pricePerDay} €{" "}
              <Typography component="span" variant="body2">
                / day
              </Typography>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {total.toFixed(2)} € total
            </Typography>
          </Box>
          <PrimaryButton onClick={() => onSelect(pkg)}>
            {ctaLabel}
          </PrimaryButton>
        </Stack>
      </CardContent>
    </Card>
  );
};
