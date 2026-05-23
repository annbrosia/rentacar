import { Paper, Typography } from "@mui/material";

export interface EarningsSummaryCardProps {
  total: number;
  currency?: string;
  subtitle?: string;
}

export const EarningsSummaryCard: React.FC<EarningsSummaryCardProps> = ({
  total,
  currency = "€",
  subtitle = "All time",
}) => {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 3,
        minWidth: 240,
        bgcolor: "primary.main",
        color: "white",
      }}
    >
      <Typography variant="caption" color="white">
        Total earnings
      </Typography>
      <Typography variant="h5" fontWeight={800} lineHeight={1.2}>
        {total.toFixed(2)} {currency}
      </Typography>
      <Typography variant="caption" color="white">
        {subtitle}
      </Typography>
    </Paper>
  );
};
