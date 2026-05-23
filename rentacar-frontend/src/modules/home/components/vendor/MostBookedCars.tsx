import { Box, Paper, Stack, Typography } from "@mui/material";
import React, { useMemo } from "react";
import { useListVendorTopBookedCars } from "../../hooks";

export const MostBookingCars: React.FC = () => {
  const { data } = useListVendorTopBookedCars();
  const max = useMemo(() => {
    if (!data || data.length === 0) {
      return 0;
    }
    return Math.max(...data.map((it) => it.rentalCount));
  }, [data]);

  return (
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
          Most booked cars
        </Typography>
        {data && (
          <Stack spacing={1.25}>
            {data.map((d) => {
              const pct = max > 0 ? (d.rentalCount / max) * 100 : 0;
              return (
                <Box key={d.model}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="baseline"
                  >
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{ mr: 1 }}
                      noWrap
                    >
                      {d.make} {d.model}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {d.rentalCount} bookings
                    </Typography>
                  </Stack>
                  <Box
                    aria-label={`${d.make} ${d.model} ${d.rentalCount} bookings`}
                    sx={{
                      mt: 0.5,
                      height: 8,
                      borderRadius: 999,
                      bgcolor: "action.hover",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        width: `${pct}%`,
                        height: "100%",
                        bgcolor: "primary.main",
                        borderRadius: 999,
                      }}
                    />
                  </Box>
                </Box>
              );
            })}
            {data.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No bookings yet.
              </Typography>
            )}
          </Stack>
        )}
      </Box>
    </Paper>
  );
};
