import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { EarningsSummaryCard } from "../components";
import {
  CancelRentalDialog,
  RentalHistoryTable,
  ViewDetailsDialog,
  ViewInvoiceDialog,
} from "../../rental-history/components";
import { Navigate, useParams } from "react-router-dom";
import { useGetCar, useGetTotalCarEarnings, useListCarRentals } from "../hooks";
import { useMemo, useState } from "react";
import type { InvoiceDto, RentalDto } from "../../../types";
import { downloadInvoicePdf } from "../../../utils";

export const VendorCarPage: React.FC = () => {
  const { carId } = useParams<{ carId: string }>();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selected, setSelected] = useState<RentalDto | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [invoice, setInvoice] = useState<InvoiceDto | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPickupAt, setSelectedPickupAt] = useState<string | null>(null);

  const {
    data: car,
    isLoading: isCarLoading,
    isError: isCarError,
  } = useGetCar(carId ?? "");
  const { data, isLoading: isRentalsLoading } = useListCarRentals(
    page,
    rowsPerPage,
    car?.id ?? ""
  );
  const rentals = useMemo(() => data?.content ?? [], [data]);

  const { data: carEarning } = useGetTotalCarEarnings(carId ?? "");

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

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

  if (!carId) {
    <Navigate to={"/cars"} />;
  }

  if (isCarLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isCarError || !car) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography color="error">Car not found</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        maxWidth: 1200,
        p: 4,
        mx: "auto",
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h5" fontWeight={800} gutterBottom>
            {car.make} {car.model}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {car.plate}
          </Typography>
        </Box>

        <Box sx={{ position: { md: "sticky" }, top: { md: 16 } }}>
          <EarningsSummaryCard total={Number(carEarning)} />
        </Box>
      </Stack>
      {isRentalsLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <RentalHistoryTable
          rentals={rentals}
          page={0}
          rowsPerPage={10}
          totalRows={10}
          showCarColumn={false}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          onViewDetails={handleView}
          onViewInvoice={handleInvoice}
          onCancel={handleOpenCancel}
        />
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
