import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import type { DashboardStats, IncidentReport, Package, Coordinates } from "../types";
import { apiService } from "../services/api";
import { storageService } from "../services/storage";
import { syncQueueService } from "../services/syncQueue";
import { useAuth } from "./AuthContext";

type PackagesAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_PACKAGES"; payload: Package[] }
  | { type: "UPDATE_PACKAGE"; payload: Package }
  | { type: "SET_ERROR"; payload: string | null };

interface PackagesState {
  packages: Package[];
  isLoading: boolean;
  error: string | null;
}

interface PackagesContextType extends PackagesState {
  stats: DashboardStats;
  refreshPackages: () => Promise<void>;
  deliverPackage: (
    packageId: string,
    location: Coordinates,
    photo?: string
  ) => Promise<void>;
  reportIncident: (
    packageId: string,
    report: IncidentReport
  ) => Promise<void>;
  getPackageById: (id: string) => Package | undefined;
}

const PackagesContext = createContext<PackagesContextType | undefined>(
  undefined
);

function packagesReducer(
  state: PackagesState,
  action: PackagesAction
): PackagesState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_PACKAGES":
      return { ...state, packages: action.payload, isLoading: false, error: null };
    case "UPDATE_PACKAGE":
      return {
        ...state,
        packages: state.packages.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };
    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false };
    default:
      return state;
  }
}

function computeStats(packages: Package[]): DashboardStats {
  const total = packages.length;
  const delivered = packages.filter((p) => p.status === "delivered").length;
  const pending = packages.filter(
    (p) => p.status === "pending" || p.status === "in_transit"
  ).length;
  const failed = packages.filter((p) => p.status === "failed").length;
  const incidents = packages.filter((p) => p.status === "incident").length;
  const progress = total > 0 ? Math.round((delivered / total) * 100) : 0;

  return { total, delivered, pending, failed, incidents, progress };
}

export function PackagesProvider({ children }: { children: React.ReactNode }) {
  const { driver, isAuthenticated } = useAuth();
  const [state, dispatch] = useReducer(packagesReducer, {
    packages: [],
    isLoading: false,
    error: null,
  });

  const refreshPackages = useCallback(async () => {
    if (!driver) return;
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const packages = await apiService.getAllPackagesByDriver(driver.id);
      dispatch({ type: "SET_PACKAGES", payload: packages });
      await storageService.savePackages(packages);
    } catch {
      // Fallback to local storage (offline-first)
      const cached = await storageService.getPackages();
      if (cached) {
        dispatch({ type: "SET_PACKAGES", payload: cached });
      } else {
        dispatch({ type: "SET_ERROR", payload: "Impossible de charger les colis" });
      }
    }
  }, [driver]);

  useEffect(() => {
    if (isAuthenticated && driver) {
      refreshPackages();
    }
  }, [isAuthenticated, driver, refreshPackages]);

  async function deliverPackage(
    packageId: string,
    location: Coordinates,
    photo?: string
  ) {
    const deliveryData = {
      status: "delivered" as const,
      deliveredAt: new Date().toISOString(),
      deliveryLocation: location,
      deliveryPhoto: photo,
    };

    // Optimistic local update
    const localPkg = state.packages.find((p) => p.id === packageId);
    if (localPkg) {
      const optimistic = { ...localPkg, ...deliveryData };
      dispatch({ type: "UPDATE_PACKAGE", payload: optimistic });
      const updatedPackages = state.packages.map((p) =>
        p.id === packageId ? optimistic : p
      );
      await storageService.savePackages(updatedPackages);
    }

    // Try API, fallback to sync queue
    try {
      const updated = await apiService.updatePackage(packageId, deliveryData);
      dispatch({ type: "UPDATE_PACKAGE", payload: updated });
    } catch {
      // Queue for later sync (offline-first)
      await syncQueueService.enqueue("VALIDATE_DELIVERY", {
        packageId,
        ...deliveryData,
      });
    }
  }

  async function reportIncident(
    packageId: string,
    report: IncidentReport
  ) {
    const incidentData = {
      status: "incident" as const,
      incidentReport: report,
    };

    // Optimistic local update
    const localPkg = state.packages.find((p) => p.id === packageId);
    if (localPkg) {
      const optimistic = { ...localPkg, ...incidentData };
      dispatch({ type: "UPDATE_PACKAGE", payload: optimistic });
      const updatedPackages = state.packages.map((p) =>
        p.id === packageId ? optimistic : p
      );
      await storageService.savePackages(updatedPackages);
    }

    // Try API, fallback to sync queue
    try {
      const updated = await apiService.updatePackage(packageId, incidentData);
      dispatch({ type: "UPDATE_PACKAGE", payload: updated });
    } catch {
      await syncQueueService.enqueue("REPORT_INCIDENT", {
        packageId,
        ...incidentData,
      });
    }
  }

  function getPackageById(id: string) {
    return state.packages.find((p) => p.id === id);
  }

  const stats = computeStats(state.packages);

  return (
    <PackagesContext.Provider
      value={{
        ...state,
        stats,
        refreshPackages,
        deliverPackage,
        reportIncident,
        getPackageById,
      }}
    >
      {children}
    </PackagesContext.Provider>
  );
}

export function usePackages() {
  const context = useContext(PackagesContext);
  if (!context) {
    throw new Error("usePackages must be used within a PackagesProvider");
  }
  return context;
}
