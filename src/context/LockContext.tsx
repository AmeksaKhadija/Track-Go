import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import { secureStorageService } from "../services/secureStorage";
import { useAuth } from "./AuthContext";

interface LockContextType {
  isLocked: boolean;
  isBiometricAvailable: boolean;
  isBiometricEnabled: boolean;
  hasPinCode: boolean;
  unlock: () => Promise<boolean>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  setupPin: (pin: string) => Promise<void>;
  toggleBiometric: (enabled: boolean) => Promise<void>;
}

const LockContext = createContext<LockContextType | undefined>(undefined);

export function LockProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [isLocked, setIsLocked] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [hasPinCode, setHasPinCode] = useState(false);
  const appState = useRef(AppState.currentState);

  // Check biometric availability on mount
  useEffect(() => {
    async function checkBiometric() {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsBiometricAvailable(compatible && enrolled);

      const enabled = await secureStorageService.isBiometricEnabled();
      setIsBiometricEnabled(enabled);

      const pin = await secureStorageService.getPinCode();
      setHasPinCode(pin !== null);
    }
    checkBiometric();
  }, []);

  // Lock when app goes to background
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (
          appState.current === "active" &&
          (nextState === "background" || nextState === "inactive")
        ) {
          // App moved to background → lock if biometric or PIN is set
          if (isBiometricEnabled || hasPinCode) {
            setIsLocked(true);
          }
        }
        appState.current = nextState;
      }
    );

    return () => subscription.remove();
  }, [isAuthenticated, isBiometricEnabled, hasPinCode]);

  const unlock = useCallback(async (): Promise<boolean> => {
    if (!isBiometricAvailable || !isBiometricEnabled) {
      // No biometric → fall through to PIN or just unlock
      if (!hasPinCode) {
        setIsLocked(false);
        return true;
      }
      return false; // Need PIN
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Déverrouiller Track&Go",
        cancelLabel: "Utiliser le code PIN",
        fallbackLabel: "Code PIN",
        disableDeviceFallback: true,
      });

      if (result.success) {
        setIsLocked(false);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [isBiometricAvailable, isBiometricEnabled, hasPinCode]);

  const unlockWithPin = useCallback(
    async (pin: string): Promise<boolean> => {
      const stored = await secureStorageService.getPinCode();
      if (stored && stored === pin) {
        setIsLocked(false);
        return true;
      }
      return false;
    },
    []
  );

  const setupPin = useCallback(async (pin: string) => {
    await secureStorageService.savePinCode(pin);
    setHasPinCode(true);
  }, []);

  const toggleBiometric = useCallback(async (enabled: boolean) => {
    await secureStorageService.setBiometricEnabled(enabled);
    setIsBiometricEnabled(enabled);
  }, []);

  return (
    <LockContext.Provider
      value={{
        isLocked,
        isBiometricAvailable,
        isBiometricEnabled,
        hasPinCode,
        unlock,
        unlockWithPin,
        setupPin,
        toggleBiometric,
      }}
    >
      {children}
    </LockContext.Provider>
  );
}

export function useLock() {
  const context = useContext(LockContext);
  if (!context) {
    throw new Error("useLock must be used within a LockProvider");
  }
  return context;
}
