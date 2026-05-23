import { MoreVert } from "@mui/icons-material";
import {
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import type { RentalDto, RentalStatus } from "../../../types";
import dayjs from "dayjs";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

function statusColor(s: RentalStatus) {
  switch (s) {
    case "CONFIRMED":
      return "success";
    case "PENDING":
      return "info";
    case "CANCELLED":
      return "default";
    default:
      return "default";
  }
}

function capitalize(text: string): string {
  return text
    ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
    : text;
}

function isFutureRental(r: RentalDto): boolean {
  // SSDF [PW.4]: validate action preconditions on FE for UX; BE still enforces policy
  return r.status !== "CANCELLED" && dayjs(r.pickupAt).isAfter(dayjs());
}

export interface RentalHistoryTableProps {
  rentals: RentalDto[];
  page: number;
  rowsPerPage: number;
  totalRows: number;
  onPageChange?: (event: unknown, newPage: number) => void;
  onRowsPerPageChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onViewDetails?: (id: string) => void;
  onViewInvoice?: (id: string) => void;
  onCancel?: (id: string) => void;
  usePagination?: boolean;
  showActions?: boolean;
  hover?: boolean;
  showCarColumn?: boolean;
}

export const RentalHistoryTable: React.FC<RentalHistoryTableProps> = ({
  rentals,
  page,
  rowsPerPage,
  totalRows,
  onPageChange,
  onRowsPerPageChange,
  onViewDetails,
  onViewInvoice,
  onCancel,
  usePagination = true,
  showActions = true,
  hover = true,
  showCarColumn = true,
}) => {
  const [anchorElMap, setAnchorElMap] = useState<
    Record<string, HTMLElement | null>
  >({});
  const [sp] = useSearchParams();
  const newRentalId = sp.get("newRental") ?? "";
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <TableContainer>
        <Table size="medium" aria-lable="rental history">
          <TableHead>
            <TableRow>
              <TableCell>Pick-up</TableCell>
              <TableCell>Drop-off</TableCell>
              <TableCell>Dates</TableCell>
              {showCarColumn && (
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                  Vehicle
                </TableCell>
              )}
              <TableCell>Status</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>
                Total
              </TableCell>
              {showActions && (
                <TableCell align="right" width={60}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {rentals.map((r) => {
              const isNew = newRentalId === r.id;
              return (
                <TableRow
                  key={r.id}
                  hover={hover}
                  sx={{
                    animation: isNew ? "rowFlash 2s ease-out 1" : undefined,
                    "@keyframes rowFlash": {
                      "0%": { boxShadow: "0 0 0 0 rgba(76, 175, 80, 0.7)" },
                      "100%": { boxShadow: "0 0 0 12px rgba(76, 175, 80, 0)" },
                    },
                  }}
                >
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {r.pickupLocation.name}, {r.pickupLocation.city}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {r.dropoffLocation.name}, {r.dropoffLocation.city}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
                      {dayjs(r.pickupAt).format("DD MMM YYYY, HH:mm")}
                      {"\n"}→ {dayjs(r.dropoffAt).format("DD MMM YYYY, HH:mm")}
                    </Typography>
                  </TableCell>
                  {showCarColumn && (
                    <TableCell
                      sx={{ display: { xs: "none", sm: "table-cell" } }}
                    >
                      <Typography variant="body2">
                        {r.car.make} {r.car.model}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell>
                    <Chip
                      size="small"
                      label={capitalize(r.status)}
                      color={statusColor(r.status) as any}
                      variant={r.status === "CANCELLED" ? "outlined" : "filled"}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={700}>
                      {r.totalPrice} €
                    </Typography>
                  </TableCell>
                  {showActions && (
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={(e) =>
                          setAnchorElMap((prev) => ({
                            ...prev,
                            [r.id]: e.currentTarget,
                          }))
                        }
                      >
                        <MoreVert fontSize="small" />
                      </IconButton>

                      <Menu
                        anchorEl={anchorElMap[r.id]}
                        open={Boolean(anchorElMap[r.id])}
                        onClose={() =>
                          setAnchorElMap((prev) => ({ ...prev, [r.id]: null }))
                        }
                      >
                        <MenuItem
                          onClick={() => {
                            onViewDetails?.(r.id);
                            setAnchorElMap((prev) => ({
                              ...prev,
                              [r.id]: null,
                            }));
                          }}
                        >
                          View details
                        </MenuItem>

                        <MenuItem
                          onClick={() => {
                            onViewInvoice?.(r.id);
                            setAnchorElMap((prev) => ({
                              ...prev,
                              [r.id]: null,
                            }));
                          }}
                        >
                          View invoice
                        </MenuItem>

                        {isFutureRental(r) && (
                          <MenuItem
                            onClick={() => {
                              onCancel?.(r.id);
                              setAnchorElMap((prev) => ({
                                ...prev,
                                [r.id]: null,
                              }));
                            }}
                          >
                            Cancel rental
                          </MenuItem>
                        )}
                      </Menu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
            {rentals.length === 0 && (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box sx={{ p: 3, textAlign: "center" }}>
                    <Typography variant="body2" color="text.secondary">
                      You don't have any rentals yet.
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
