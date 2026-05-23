import { Box, CircularProgress, Typography } from "@mui/material";
import { RentalHistoryTable } from "../components/RentalHistoryTable";
import { useMemo, useState } from "react";
import { CancelRentalDialog, ViewDetailsDialog } from "../components";
import { ViewInvoiceDialog } from "../components/ViewInvoiceDialog";
import { useListRentalHistory } from "../hooks";
import type { InvoiceDto, RentalDto } from "../../../types";
import { downloadInvoicePdf } from "../../../utils";

export const RentalHistoryPage: React.FC = () => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selected, setSelected] = useState<RentalDto | null>(null);

  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoice, setInvoice] = useState<InvoiceDto | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPickupAt, setSelectedPickupAt] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading, isError } = useListRentalHistory(page, rowsPerPage);

  const rentals = useMemo(() => data?.content ?? [], [data]);

  const handleView = (id: string) => {
    const rental = rentals.find((r) => r.id === id) ?? null;
    setSelected(rental);
    setDetailsOpen(true);
  };

  const handleInvoice = (id: string) => {
    const rental = rentals.find((r) => r.id === id);
    if (!rental) return;
    setInvoice(rental.invoice);
    setInvoiceOpen(true);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenCancel = (id: string) => {
    const rental = rentals.find((r) => r.id === id);
    if (!rental) return;
    setSelectedId(rental.id);
    setSelectedPickupAt(rental.pickupAt);
    setCancelOpen(true);
  };

  const handleCloseCancel = () => {
    setCancelOpen(false);
    setSelectedId(null);
    setSelectedPickupAt(null);
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1200,
        p: 4,
        mx: "auto",
      }}
    >
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Rental history
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        View all your past and current bookings in one place.
      </Typography>

      {isLoading ? (
        <Box sx={{ height: 200, display: "grid", placeItems: "center" }}>
          <CircularProgress />{" "}
        </Box>
      ) : isError ? (
        <Typography variant="body2">
          Could not load rental history. Please try again.
        </Typography>
      ) : (
        data && (
          <RentalHistoryTable
            rentals={rentals}
            page={data.number}
            rowsPerPage={data.size}
            totalRows={data.totalElements}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            onViewDetails={handleView}
            onViewInvoice={handleInvoice}
            onCancel={handleOpenCancel}
          />
        )
      )}

      <ViewDetailsDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        booking={selected}
      />

      <ViewInvoiceDialog
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        invoice={invoice}
        onDownload={() => invoice && downloadInvoicePdf(invoice)}
      />

      {selectedId && selectedPickupAt && (
        <CancelRentalDialog
          open={cancelOpen}
          onClose={handleCloseCancel}
          rentalId={selectedId}
          pickupAtIso={selectedPickupAt}
        />
      )}
    </Box>
  );
};
