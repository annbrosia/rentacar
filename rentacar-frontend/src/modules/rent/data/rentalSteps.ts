export const rentalSteps = [
  "Trip Details",
  "Select Vehicle",
  "Insurance Options",
  "Review & Confirm",
] as const;

export type RentalStep = (typeof rentalSteps)[number];
