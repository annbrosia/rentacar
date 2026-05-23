import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { PrimaryButton, SecondaryButton } from "../../../components";
import type { InvoiceDto } from "../../../types";

export interface ViewInvoiceDialogProps {
  open: boolean;
  onClose: () => void;
  invoice: InvoiceDto | null;
  onDownload?: () => void;
}

export const ViewInvoiceDialog: React.FC<ViewInvoiceDialogProps> = ({
  open,
  onClose,
  invoice,
  onDownload,
}) => {
  if (!invoice) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Invoice
        <Typography variant="caption" color="text.secondary" display="block">
          Number: {invoice.number}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Table size="small" aria-label="invoice">
          <TableHead>
            <TableCell>Description</TableCell>
            <TableCell>Quantity</TableCell>
            <TableCell>Unit Price</TableCell>
            <TableCell>Amount</TableCell>
          </TableHead>
          <TableBody>
            {invoice.lines.map((l, idx) => (
              <TableRow key={idx}>
                <TableCell>{l.description}</TableCell>
                <TableCell>{l.quantity}</TableCell>
                <TableCell align="right">
                  {Number(l.unitPrice).toFixed(2)} €
                </TableCell>
                <TableCell align="right">
                  {Number(l.totalPrice).toFixed(2)} €
                </TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell colSpan={4} sx={{ p: 0 }}>
                <Divider />
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={4} sx={{ p: 0 }}>
                <Divider />
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell colSpan={3}>
                <Typography variant="subtitle2" fontWeight={800}>
                  Total
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="subtitle2" fontWeight={800}>
                  {Number(invoice.total).toFixed(2)} €
                </Typography>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        {onDownload && (
          <PrimaryButton onClick={onDownload}>Download invoice</PrimaryButton>
        )}
        <SecondaryButton onClick={onClose}>Close</SecondaryButton>
      </DialogActions>
    </Dialog>
  );
};
