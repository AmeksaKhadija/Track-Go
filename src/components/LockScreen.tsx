import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLock } from "../context/LockContext";
import { Colors, Spacing, FontSize } from "../constants/colors";

const PIN_LENGTH = 4;
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export function LockScreen() {
  const { isLocked, unlock, unlockWithPin, isBiometricAvailable, isBiometricEnabled } =
    useLock();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [showPin, setShowPin] = useState(false);

  // Try biometric unlock on mount
  useEffect(() => {
    if (isLocked && isBiometricAvailable && isBiometricEnabled) {
      handleBiometric();
    } else if (isLocked) {
      setShowPin(true);
    }
  }, [isLocked]);

  async function handleBiometric() {
    const success = await unlock();
    if (!success) {
      setShowPin(true);
    }
  }

  async function handlePinInput(key: string) {
    if (key === "del") {
      setPin((prev) => prev.slice(0, -1));
      setError(false);
      return;
    }

    if (key === "" || pin.length >= PIN_LENGTH) return;

    const newPin = pin + key;
    setPin(newPin);

    if (newPin.length === PIN_LENGTH) {
      const success = await unlockWithPin(newPin);
      if (!success) {
        setError(true);
        Vibration.vibrate(200);
        setTimeout(() => {
          setPin("");
          setError(false);
        }, 500);
      }
    }
  }

  if (!isLocked) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.lockIcon}>
          <Ionicons name="lock-closed" size={40} color={Colors.textInverse} />
        </View>
        <Text style={styles.title}>Track&Go</Text>
        <Text style={styles.subtitle}>
          {showPin
            ? "Entrez votre code PIN"
            : "Déverrouillage biométrique..."}
        </Text>
      </View>

      {showPin && (
        <>
          {/* PIN Dots */}
          <View style={styles.dotsRow}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i < pin.length && styles.dotFilled,
                  error && styles.dotError,
                ]}
              />
            ))}
          </View>

          {error && (
            <Text style={styles.errorText}>Code PIN incorrect</Text>
          )}

          {/* Numpad */}
          <View style={styles.numpad}>
            {KEYS.map((key, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.numKey,
                  key === "" && styles.numKeyEmpty,
                ]}
                onPress={() => handlePinInput(key)}
                activeOpacity={0.6}
                disabled={key === ""}
              >
                {key === "del" ? (
                  <Ionicons
                    name="backspace-outline"
                    size={24}
                    color={Colors.textInverse}
                  />
                ) : (
                  <Text style={styles.numKeyText}>{key}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Biometric retry */}
          {isBiometricAvailable && isBiometricEnabled && (
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometric}
            >
              <Ionicons
                name="finger-print"
                size={24}
                color={Colors.textInverse}
              />
              <Text style={styles.biometricText}>
                Utiliser la biométrie
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  lockIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.textInverse,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: "rgba(255,255,255,0.7)",
    marginTop: Spacing.xs,
  },
  dotsRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "transparent",
  },
  dotFilled: {
    backgroundColor: Colors.textInverse,
    borderColor: Colors.textInverse,
  },
  dotError: {
    borderColor: Colors.danger,
    backgroundColor: Colors.danger,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSize.sm,
    marginBottom: Spacing.md,
  },
  numpad: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 260,
    justifyContent: "center",
  },
  numKey: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
    margin: 6,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  numKeyEmpty: {
    backgroundColor: "transparent",
  },
  numKeyText: {
    fontSize: FontSize.xxl,
    fontWeight: "600",
    color: Colors.textInverse,
  },
  biometricButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    padding: Spacing.md,
  },
  biometricText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
  },
});
