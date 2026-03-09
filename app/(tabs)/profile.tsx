import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
  ScrollView,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import { usePackages } from "../../src/context/PackagesContext";
import { useLock } from "../../src/context/LockContext";
import { useSync } from "../../src/context/SyncContext";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";

const SYNC_LABELS = {
  synced: "Synchronisé",
  pending: "Actions en attente",
  syncing: "Synchronisation...",
  offline: "Hors ligne",
} as const;

export default function ProfileScreen() {
  const { driver, logout } = useAuth();
  const { stats } = usePackages();
  const { isBiometricAvailable, isBiometricEnabled, hasPinCode, toggleBiometric, setupPin } = useLock();
  const { syncState, pendingCount, syncNow } = useSync();
  const router = useRouter();

  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinInput, setPinInput] = useState("");

  function handleLogout() {
    Alert.alert("Déconnexion", "Voulez-vous vraiment vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnexion",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  async function handlePinSetup() {
    if (pinInput.length !== 4) {
      Alert.alert("Erreur", "Le code PIN doit contenir 4 chiffres.");
      return;
    }
    await setupPin(pinInput);
    setPinInput("");
    setShowPinSetup(false);
    Alert.alert("Succès", "Code PIN configuré avec succès.");
  }

  if (!driver) return null;

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.textInverse} />
          </View>
          <Text style={styles.name}>{driver.name}</Text>
          <Text style={styles.email}>{driver.email}</Text>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Statistiques du jour</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total colis</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.success }]}>
                {stats.delivered}
              </Text>
              <Text style={styles.statLabel}>Livrés</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.warning }]}>
                {stats.pending}
              </Text>
              <Text style={styles.statLabel}>En attente</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.secondary }]}>
                {stats.progress}%
              </Text>
              <Text style={styles.statLabel}>Progression</Text>
            </View>
          </View>
        </View>

        {/* Sync Status */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Synchronisation</Text>
          <TouchableOpacity style={styles.infoRow} onPress={syncNow}>
            <Ionicons
              name={syncState === "synced" ? "cloud-done" : syncState === "offline" ? "cloud-offline" : "cloud-upload"}
              size={20}
              color={syncState === "synced" ? Colors.success : syncState === "offline" ? Colors.textLight : Colors.warning}
            />
            <Text style={styles.infoText}>
              {SYNC_LABELS[syncState]}
              {pendingCount > 0 && ` (${pendingCount})`}
            </Text>
            {syncState === "pending" && (
              <Ionicons name="refresh" size={18} color={Colors.info} />
            )}
          </TouchableOpacity>
        </View>

        {/* Security Settings */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Sécurité</Text>

          {isBiometricAvailable && (
            <View style={styles.settingRow}>
              <View style={styles.settingLabel}>
                <Ionicons name="finger-print" size={20} color={Colors.primary} />
                <Text style={styles.infoText}>Verrouillage biométrique</Text>
              </View>
              <Switch
                value={isBiometricEnabled}
                onValueChange={toggleBiometric}
                trackColor={{ false: Colors.border, true: Colors.primaryLight }}
                thumbColor={isBiometricEnabled ? Colors.primary : Colors.textLight}
              />
            </View>
          )}

          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => setShowPinSetup(!showPinSetup)}
          >
            <Ionicons name="keypad-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              Code PIN {hasPinCode ? "(configuré)" : "(non configuré)"}
            </Text>
            <Ionicons
              name={showPinSetup ? "chevron-up" : "chevron-forward"}
              size={18}
              color={Colors.textLight}
            />
          </TouchableOpacity>

          {showPinSetup && (
            <View style={styles.pinSetup}>
              <TextInput
                style={styles.pinInput}
                placeholder="Code PIN (4 chiffres)"
                placeholderTextColor={Colors.textLight}
                value={pinInput}
                onChangeText={setPinInput}
                keyboardType="number-pad"
                maxLength={4}
                secureTextEntry
              />
              <TouchableOpacity
                style={styles.pinButton}
                onPress={handlePinSetup}
              >
                <Text style={styles.pinButtonText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{driver.phone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="car-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>Véhicule : {driver.vehicleId}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  profileHeader: {
    backgroundColor: Colors.primary,
    alignItems: "center",
    paddingVertical: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  name: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.textInverse,
  },
  email: {
    fontSize: FontSize.md,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },
  statsSection: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginTop: -Spacing.lg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: FontSize.xxl,
    fontWeight: "800",
    color: Colors.text,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  infoSection: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  settingLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: FontSize.md,
    color: Colors.text,
    flex: 1,
  },
  pinSetup: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  pinInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.lg,
    color: Colors.text,
    letterSpacing: 8,
    textAlign: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pinButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    justifyContent: "center",
  },
  pinButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.sm,
    fontWeight: "700",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  logoutText: {
    fontSize: FontSize.lg,
    fontWeight: "600",
    color: Colors.danger,
  },
});
