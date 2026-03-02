import { API_BASE_URL, ENDPOINTS } from "../constants/api";
import type { Package, Driver } from "../types";

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const apiService = {
  async login(email: string, password: string): Promise<Driver | null> {
    const drivers = await request<(Driver & { password: string })[]>(
      `${ENDPOINTS.drivers}?email=${encodeURIComponent(email)}`
    );
    const driver = drivers[0];
    if (driver && driver.password === password) {
      const { password: _, ...driverData } = driver;
      return driverData;
    }
    return null;
  },

  async getRoutePackages(routeId: string): Promise<Package[]> {
    return request<Package[]>(
      `${ENDPOINTS.packages}?routeId=${routeId}&_sort=order`
    );
  },

  async getDriverRoute(driverId: string): Promise<{ id: string } | null> {
    const routes = await request<{ id: string }[]>(
      `${ENDPOINTS.routes}?driverId=${driverId}&date=2026-03-02`
    );
    return routes[0] ?? null;
  },

  async updatePackage(
    packageId: string,
    data: Partial<Package>
  ): Promise<Package> {
    return request<Package>(`${ENDPOINTS.packages}/${packageId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async getAllPackagesByDriver(driverId: string): Promise<Package[]> {
    const route = await this.getDriverRoute(driverId);
    if (!route) return [];
    return this.getRoutePackages(route.id);
  },
};
