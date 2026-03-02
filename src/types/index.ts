export type PackageStatus =
  | "pending"
  | "in_transit"
  | "delivered"
  | "failed"
  | "incident";

export type IncidentType =
  | "absent"
  | "damaged"
  | "wrong_address"
  | "refused"
  | "other";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Package {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  city: string;
  postalCode: string;
  coordinates: Coordinates;
  status: PackageStatus;
  weight: number;
  description: string;
  deliveryWindow: string;
  deliveredAt?: string;
  deliveryLocation?: Coordinates;
  deliveryPhoto?: string;
  incidentReport?: IncidentReport;
  order: number;
}

export interface IncidentReport {
  type: IncidentType;
  comment: string;
  photo?: string;
  createdAt: string;
}

export interface DeliveryRoute {
  id: string;
  date: string;
  driverId: string;
  packages: Package[];
  startLocation: Coordinates;
  status: "not_started" | "in_progress" | "completed";
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleId: string;
  avatar?: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  driver: Driver | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface DashboardStats {
  total: number;
  delivered: number;
  pending: number;
  failed: number;
  incidents: number;
  progress: number;
}
