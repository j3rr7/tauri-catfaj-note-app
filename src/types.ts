export interface Customer {
  id: number;
  name: string;
  isActive: boolean; // Allows "soft deleting" customers
  orderDates: string[]; // Array of YYYY-MM-DD date strings when customer will order
}

export interface DailyState {
  date: string; // YYYY-MM-DD
  menuItems: string[];
}

export interface Exclusion {
  date: string;
  customerId: number;
  itemName: string;
}
