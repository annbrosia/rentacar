export type InsuranceFeatureType = "BOOLEAN" | "MONEY" | "INTEGER" | "TEXT";
export type InsurancePlan = "BASIC" | "STANDARD" | "PREMIUM";

export interface InsuranceFeatureDto {
  featureKey: string;
  label: string;
  value: string;
  type: InsuranceFeatureType;
}

export interface InsuranceDto {
  id: string;
  name: string;
  plan: InsurancePlan;
  pricePerDay: string;
  features: InsuranceFeatureDto[];
}
