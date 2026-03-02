export const Colors = {
  primary: "#1E3A5F",
  primaryLight: "#2E5A8F",
  primaryDark: "#0E2A4F",
  secondary: "#FF6B35",
  secondaryLight: "#FF8A5C",
  accent: "#00B4D8",
  success: "#2ECC71",
  warning: "#F39C12",
  danger: "#E74C3C",
  info: "#3498DB",

  background: "#F5F7FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  card: "#FFFFFF",

  text: "#1A1A2E",
  textSecondary: "#6B7280",
  textLight: "#9CA3AF",
  textInverse: "#FFFFFF",

  border: "#E5E7EB",
  borderLight: "#F3F4F6",
  divider: "#E5E7EB",

  overlay: "rgba(0, 0, 0, 0.5)",
  shadow: "rgba(0, 0, 0, 0.1)",

  statusPending: "#F39C12",
  statusInTransit: "#3498DB",
  statusDelivered: "#2ECC71",
  statusFailed: "#E74C3C",
  statusIncident: "#9B59B6",
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
} as const;
