import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Driver, Package } from "../types";

const KEYS = {
  AUTH_TOKEN: "@trackgo/auth_token",
  DRIVER: "@trackgo/driver",
  PACKAGES: "@trackgo/packages",
} as const;

export const storageService = {
  async saveAuth(driver: Driver, token: string): Promise<void> {
    await AsyncStorage.multiSet([
      [KEYS.AUTH_TOKEN, token],
      [KEYS.DRIVER, JSON.stringify(driver)],
    ]);
  },

  async getAuth(): Promise<{ driver: Driver; token: string } | null> {
    const values = await AsyncStorage.multiGet([KEYS.AUTH_TOKEN, KEYS.DRIVER]);
    const token = values[0][1];
    const driverJson = values[1][1];

    if (token && driverJson) {
      return { driver: JSON.parse(driverJson), token };
    }
    return null;
  },

  async clearAuth(): Promise<void> {
    await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.DRIVER]);
  },

  async savePackages(packages: Package[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.PACKAGES, JSON.stringify(packages));
  },

  async getPackages(): Promise<Package[] | null> {
    const data = await AsyncStorage.getItem(KEYS.PACKAGES);
    return data ? JSON.parse(data) : null;
  },

  async clearPackages(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.PACKAGES);
  },
};
