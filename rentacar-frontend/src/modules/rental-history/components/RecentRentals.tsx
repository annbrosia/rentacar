import { Box, Paper, Typography } from "@mui/material";
import { RentalHistoryTable } from "./RentalHistoryTable";
import { useNavigate } from "react-router-dom";
import { PrimaryButton } from "../../../components";
import { useListRentalHistory } from "../hooks";
import { useMemo } from "react";

export const RecentRentals: React.FC = () => {
  const navigate = useNavigate();
  const { data } = useListRentalHistory(0, 3);
  const rentals = useMemo(() => data?.content ?? [], [data]);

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
            Recent rentals
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1">
              Quick view of your latest bookings.
            </Typography>
          </Box>
          {data && (
            <RentalHistoryTable
              rentals={rentals}
              page={data.number}
              rowsPerPage={data.size}
              totalRows={data.totalElements}
              usePagination={false}
              hover={false}
              showActions={false}
            />
          )}
          <Box sx={{ display: "flex", mt: 3 }}>
            <PrimaryButton
              sx={{ ml: "auto" }}
              onClick={() => navigate("/rental-history")}
            >
              See all
            </PrimaryButton>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};
