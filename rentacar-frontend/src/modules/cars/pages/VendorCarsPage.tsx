import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import {
  AddCarDialog,
  DeleteCarDialog,
  EarningsSummaryCard,
  VendorCarsTable,
} from "../components";
import { useNavigate } from "react-router-dom";
import { PrimaryButton } from "../../../components";
import { useMemo, useState } from "react";
import { useGetTotalVendorEarnings, useListVendorCars } from "../hooks";

export const VendorCarsPage: React.FC = () => {
  const navigate = useNavigate();
  const [addCarOpen, setAddCarOpen] = useState(false);
  const [deleteCarOpen, setDeleteCarOpen] = useState(false);
  const [carToDelete, setCarToDelete] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading, isError } = useListVendorCars(page, rowsPerPage);
  const vendorCars = useMemo(() => data?.content ?? [], [data]);

  const { data: totalEarnings } = useGetTotalVendorEarnings();

  const handleOpenAddCar = () => {
    setAddCarOpen(true);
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

  const handleDeleteClick = (carId: string) => {
    setCarToDelete(carId);
    setDeleteCarOpen(true);
  };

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
            All cars
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Manage your fleet: view, filter, and update vehicles.
          </Typography>
          <PrimaryButton onClick={handleOpenAddCar}>Add new car</PrimaryButton>
        </Box>
        {totalEarnings && (
          <Box sx={{ position: { md: "sticky" }, top: { md: 16 } }}>
            <EarningsSummaryCard total={Number(totalEarnings)} />
          </Box>
        )}
      </Stack>

      {isLoading ? (
        <Box sx={{ height: 200, display: "grid", placeItems: "center" }}>
          <CircularProgress />
        </Box>
      ) : isError ? (
        <Typography variant="body2">
          Could not load cars. Please try again.
        </Typography>
      ) : (
        data && (
          <VendorCarsTable
            vendorCars={vendorCars}
            page={data.number}
            rowsPerPage={data.size}
            totalRows={data.totalElements}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            onView={(id: string) => navigate(`/cars/${id}`)}
            onDelete={handleDeleteClick}
          />
        )
      )}

      <AddCarDialog open={addCarOpen} onClose={() => setAddCarOpen(false)} />
      <DeleteCarDialog
        open={deleteCarOpen}
        carId={carToDelete}
        onClose={() => {
          setDeleteCarOpen(false);
          setCarToDelete(null);
        }}
      />
    </Box>
  );
};
