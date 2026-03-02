import { Platform } from "react-native";

const ANDROID_EMULATOR_HOST = "10.0.2.2";
const IOS_SIMULATOR_HOST = "localhost";
const DEFAULT_HOST = "localhost";

function getApiHost(): string {
  if (Platform.OS === "android") return ANDROID_EMULATOR_HOST;
  if (Platform.OS === "ios") return IOS_SIMULATOR_HOST;
  return DEFAULT_HOST;
}

export const API_PORT = 3001;
export const API_BASE_URL = `http://${getApiHost()}:${API_PORT}`;

export const ENDPOINTS = {
  drivers: "/drivers",
  routes: "/routes",
  packages: "/packages",
  login: "/login",
} as const;
