export type InvoiceStatus = "DRAFT" | "ISSUED" | "PAID" | "VOID";
export type InvoiceLineCategory = "RENTAL_FEE" | "INSURANCE_FEE" | "TAX";
export type InvoiceLine = {
  id: string;
  description: string;
  category: InvoiceLineCategory;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
};

export type InvoiceDto = {
  id: string;
  number: string;
  issueDate: string;
  dueDate: string;
  subtotal: string;
  taxAmount: string;
  total: string;
  currency: string;
  status: InvoiceStatus;
  createdAt: string;
  lines: InvoiceLine[];
};

export type DailyEarningDto = {
  day: Date;
  total: string;
};
