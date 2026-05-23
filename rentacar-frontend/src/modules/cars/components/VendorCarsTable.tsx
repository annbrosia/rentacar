import { Delete, FormatListNumbered } from "@mui/icons-material";
import {
  Box,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import type { CarDto } from "../../../types";

export interface VendorCarsTableProps {
  vendorCars: CarDto[];
  page: number;
  rowsPerPage: number;
  totalRows: number;
  onPageChange?: (event: unknown, newPage: number) => void;
  onRowsPerPageChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onView?: (id: string) => void;
  usePagination?: boolean;
  showActions?: boolean;
  hover?: boolean;
  onDelete?: (id: string) => void;
}

export const VendorCarsTable: React.FC<VendorCarsTableProps> = ({
  vendorCars,
  page,
  rowsPerPage,
  totalRows,
  onPageChange,
  onRowsPerPageChange,
  onView,
  usePagination = true,
  showActions = true,
  hover = true,
  onDelete,
}) => {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <TableContainer>
        <Table size="medium" aria-lable="all vendor cars">
          <TableHead>
            <TableRow>
              <TableCell>License Plate</TableCell>
              <TableCell>Vin</TableCell>
              <TableCell>Title</TableCell>

              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                Seats
              </TableCell>
              <TableCell>Trans.</TableCell>

              <TableCell>Engine</TableCell>
              <TableCell>Price per day</TableCell>
              <TableCell>Status</TableCell>
              {showActions && (
                <TableCell align="right" width={60}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {vendorCars.map((r) => (
              <TableRow key={r.id} hover={hover}>
                <TableCell>
                  <Typography variant="body2" fontWeight={600}>
                    {r.plate}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{r.vin}</Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ overflow: "hidden", textOverflow: "ellipsis" }}
                  >
                    {r.make} {r.model}
                  </Typography>
                </TableCell>

                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                  <Typography variant="body2">{r.seats}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {r.transmission === "AUTOMATIC" ? "A/T" : "M/T"}
                  </Typography>
                </TableCell>

                <TableCell>
                  <Typography variant="body2">
                    {r.fuelType === "ELECTRIC"
                      ? "Electric"
                      : r.fuelType === "HYBRID"
                      ? "Hybrid"
                      : "ICE"}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {Number(r.dailyRentalPrice).toFixed(2)} €
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      r.status.charAt(0).toUpperCase() +
                      r.status.slice(1).toLowerCase()
                    }
                    color={r.status === "AVAILABLE" ? "success" : "default"}
                    sx={{ borderRadius: 8 }}
                  />
                </TableCell>

                {showActions && (
                  <TableCell align="right">
                    <Tooltip title="View bookings">
                      <IconButton size="small" onClick={() => onView?.(r.id)}>
                        <FormatListNumbered fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => onDelete?.(r.id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {vendorCars.length === 0 && (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box sx={{ p: 3, textAlign: "center" }}>
                    <Typography variant="body2" color="text.secondary">
                      You don't have any cars yet.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {usePagination && onPageChange && onRowsPerPageChange && (
        <TablePagination
          component="div"
          count={totalRows}
          page={page}
          onPageChange={onPageChange}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={onRowsPerPageChange}
          rowsPerPageOptions={[5, 10, 25]}
        />
      )}
    </Paper>
  );
};
