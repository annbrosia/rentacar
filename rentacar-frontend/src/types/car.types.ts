export type Transmission = "MANUAL" | "AUTOMATIC";
export type FuelType = "GASOLINE" | "DIESEL" | "ELECTRIC" | "HYBRID";
export type CarStatus =
  | "AVAILABLE"
  | "RENTED"
  | "MAINTENANCE"
  | "RESERVED"
  | "INACTIVE";

export type CarDisplayDto = {
  id: string;
  make: string;
  model: string;
  year: number;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  dailyRentalPrice: string;
  imageUrl: string;
};

export type CarDto = {
  id: string;
  plate: string;
  vin: string;
  make: string;
  model: string;
  year: number;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  dailyRentalPrice: string;
  imageUrl: string;
  status: CarStatus;
};

export type VendorCarDashboardDto = {
  id: string;
  plate: string;
  make: string;
  model: string;
  dailyRentalPrice: string;
  isBooked: boolean;
};

export type VendorCarTopBookedDto = {
  id: string;
  plate: string;
  make: string;
  model: string;
  rentalCount: number;
};

export type CarDeletionImpactDto = {
  needsReplacement: boolean;
  affectedBookings: number;
  affectedWindows: BookingWindowDto[];
  candidates: CandidateCarDto[];
};

export type CandidateCarDto = {
  id: string;
  make: string;
  model: string;
};

export type BookingWindowDto = {
  pickupAt: string;
  dropoffAt: string;
};
