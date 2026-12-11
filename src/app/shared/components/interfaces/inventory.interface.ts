export interface InventoryPeriod {
  id?: string;
  startDate?: string;
  endDate?: string;
  reason?: string;
  isActive?: boolean;
  currentPeriod?: boolean;
  surchageAmount?: number;
  taxLessOrEqualFiveYears?: number;
  taxMoreFiveYears?: number;
}
