export type BundleStatus = 'STOCK' | 'LOADED' | 'DISPATCHED' | 'RECEIVED';
export type TripStatus = 'OPEN' | 'CLOSED';

export interface Bundle {
  id: string;
  item_name: string;
  pcs_per_bundle: number;
  colour: string;
  packager_name: string;
  production_date: string;
  weight_kg: number;
  status: BundleStatus;
  created_at: string;
  received_at?: string;
  received_by?: string;
  received_branch?: string;
}

export interface Trip {
  id: string;
  vehicle_no: string;
  driver_name: string;
  destination: string;
  capacity: number;
  status: TripStatus;
  created_at: string;
}

export interface TripBundle {
  id: string;
  trip_id: string;
  bundle_id: string;
  scanned_at: string;
  scanned_by: string;
  cancelled: boolean;
}

export interface ScanResult {
  success: boolean;
  message: string;
  bundle?: Bundle;
  type: 'success' | 'duplicate' | 'error' | 'already_dispatched' | 'wrong_trip' | 'warning';
}
