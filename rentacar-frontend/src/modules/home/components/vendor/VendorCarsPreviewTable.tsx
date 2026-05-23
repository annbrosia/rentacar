import {
  Box,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import React from "react";
import { useListVendorDashboardCars } from "../../hooks";

export type VendorCar = {
  id: string;
  model: string;
  plate: string;
  booked: boolean;
  pricePerDay: number;
};

export interface VendorCarsTableProps {
  onSeeAll: () => void;
}

const statusChip = (booked: boolean) => (
  <Chip
    size="small"
    label={booked ? "Booked" : "Available"}
    color={booked ? "error" : "success"}
    variant={booked ? "outlined" : "filled"}
  />
);

export const VendorCarsPreviewTable: React.FC<VendorCarsTableProps> = ({
  onSeeAll,
}) => {
  const { data } = useListVendorDashboardCars();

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
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <Typography variant="h6" fontWeight={800}>
            Your Cars
          </Typography>
        </Stack>

        <Table
          size="small"
          aria-label="vendor cars"
          sx={{ tableLayout: "fixed" }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Car</TableCell>
              <TableCell>Plate</TableCell>
              <TableCell>Rate / day</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data &&
              data.slice(0, 6).map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600} noWrap>
                      {c.make} {c.model}
                    </Typography>
                  </TableCell>
                  <TableCell>{c.plate}</TableCell>
                  <TableCell>
                    {Number(c.dailyRentalPrice).toFixed(2)} €
                  </TableCell>
                  <TableCell>{statusChip(c.isBooked)}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <Link
          component="button"
          onClick={onSeeAll}
          sx={{ display: "block", mx: "auto", width: "fit-content", mt: 2 }}
        >
          See all
        </Link>
      </Box>
    </Paper>
  );
};
