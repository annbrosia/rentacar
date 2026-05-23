import type { CarDisplayDto } from "./car.types";
import type { InsuranceDto } from "./insurance.types";
import type { InvoiceDto } from "./invoice.types";
import type { LocationDto } from "./location.types";

export type RentalStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PICKED_UP"
  | "RETURNED"
  | "CANCELLED";

export type RentalDto = {
  id: string;
  car: CarDisplayDto;
  pickupLocation: LocationDto;
  dropoffLocation: LocationDto;
  pickupAt: string;
  dropoffAt: string;
  status: RentalStatus;
  insurance: InsuranceDto;
  totalPrice: string;
  createdAt: string;
  invoice: InvoiceDto;
  confirmationNumber: string;
};
