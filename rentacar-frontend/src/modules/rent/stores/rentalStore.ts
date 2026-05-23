import type { Dayjs } from "dayjs";
import type { CarDisplayDto, InsuranceDto, LocationDto } from "../../../types";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import dayjs from "dayjs";

interface RentalState {
  pickup: LocationDto | null;
  dropoff: LocationDto | null;
  pickupAt: string | null; // SSDF [PO.3]: persist as ISO string (stable, locale-agnostic)
  dropoffAt: string | null;

  selectedCar: CarDisplayDto | null;
  insurance: InsuranceDto | null;

  currentStep: number;

  setSearchCriteria: (data: {
    pickup: LocationDto | null;
    dropoff: LocationDto | null;
    pickupAt: Dayjs | null;
    dropoffAt: Dayjs | null;
  }) => void;

  setSelectedCar: (car: CarDisplayDto | null) => void;
  setInsurance: (insurance: InsuranceDto | null) => void;

  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  previousStep: () => void;

  reset: () => void;

  getPickupAt: () => Dayjs | null;
  getDropoffAt: () => Dayjs | null;
  getDuration: () => number;
  getTotalPrice: () => number;
}

const initialState = {
  pickup: null,
  dropoff: null,
  pickupAt: null,
  dropoffAt: null,
  selectedCar: null,
  insurance: null,
  currentStep: 0,
};

export const useRentalStore = create<RentalState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setSearchCriteria: (data) =>
        set(() => ({
          // SSDF [PW.4]: trust boundary-only store normalized values
          pickup: data.pickup,
          dropoff: data.dropoff,
          pickupAt: data.pickupAt?.toISOString() ?? null,
          dropoffAt: data.dropoffAt?.toISOString() ?? null,
        })),

      setSelectedCar: (car) => set({ selectedCar: car }),
      setInsurance: (insurance) => set({ insurance }),

      setCurrentStep: (step) => set({ currentStep: step }),

      nextStep: () => set((state) => ({ currentStep: state.currentStep + 1 })),

      previousStep: () =>
        set((state) => ({ currentStep: Math.max(0, state.currentStep - 1) })),

      reset: () => set(initialState), // SSDF [RV.1]: predictable reset; also call on logout

      getPickupAt: () => {
        const { pickupAt } = get();
        return pickupAt ? dayjs(pickupAt) : null;
      },

      getDropoffAt: () => {
        const { dropoffAt } = get();
        return dropoffAt ? dayjs(dropoffAt) : null;
      },

      getDuration: () => {
        const pickupAt = get().getPickupAt();
        const dropoffAt = get().getDropoffAt();
        if (!pickupAt || !dropoffAt) {
          return 0;
        }
        const days = Math.ceil(dropoffAt.diff(pickupAt, "day", true));
        // SSDF [PW.1]: enforce sane client-side bounds; server revalidates anyway
        if (days < 0) {
          return 0;
        }
        const MAX_DAYS = 60;
        return Math.min(days, MAX_DAYS);
      },

      getTotalPrice: () => {
        const { selectedCar, insurance } = get();
        const duration = get().getDuration();

        let total = 0;

        if (selectedCar) {
          total += +selectedCar.dailyRentalPrice * duration;
        }

        if (insurance) {
          total += +insurance.pricePerDay * duration;
        }

        total += total * 0.1; //tax

        return total;
      },
    }),
    {
      name: "rental-storage",
      storage: createJSONStorage(() => localStorage),
      // SSDF [PS.2]: do not persist tokens/PII-only business selections
      partialize: (state) => ({
        pickup: state.pickup,
        dropoff: state.dropoff,
        pickupAt: state.pickupAt,
        dropoffAt: state.dropoffAt,
        selectedCar: state.selectedCar,
        insurance: state.insurance,
        currentStep: state.currentStep,
      }),
      // SSDF [RV.1]: version for forward-compatible migrations if shape changes later
      version: 1,
    }
  )
);
