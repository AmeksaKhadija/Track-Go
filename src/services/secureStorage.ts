import * as SecureStore from "expo-secure-store";

const KEYS = {
  AUTH_TOKEN: "trackgo_auth_token",
  PIN_CODE: "trackgo_pin_code",
  BIOMETRIC_ENABLED: "trackgo_biometric_enabled",
} as const;

export const secureStorageService = {
  async saveToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
  },

  async deleteToken(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
  },

  async savePinCode(pin: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.PIN_CODE, pin);
  },

  async getPinCode(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.PIN_CODE);
  },

  async deletePinCode(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.PIN_CODE);
  },

  async setBiometricEnabled(enabled: boolean): Promise<void> {
    await SecureStore.setItemAsync(
      KEYS.BIOMETRIC_ENABLED,
      enabled ? "true" : "false"
    );
  },

  async isBiometricEnabled(): Promise<boolean> {
    const value = await SecureStore.getItemAsync(KEYS.BIOMETRIC_ENABLED);
    return value === "true";
  },
};
