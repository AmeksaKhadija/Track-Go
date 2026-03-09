import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSync } from "../context/SyncContext";
import { Colors, Spacing, FontSize } from "../constants/colors";
import type { SyncState } from "../types/sync";

const SYNC_CONFIG: Record<
  SyncState,
  { icon: keyof typeof Ionicons.glyphMap; color: string; label: string }
> = {
  synced: { icon: "cloud-done", color: Colors.success, label: "Synchronisé" },
  pending: { icon: "cloud-upload", color: Colors.warning, label: "En attente" },
  syncing: { icon: "sync", color: Colors.info, label: "Synchro..." },
  offline: { icon: "cloud-offline", color: Colors.textLight, label: "Hors ligne" },
};

export function SyncBadge() {
  const { syncState, pendingCount, syncNow } = useSync();
  const config = SYNC_CONFIG[syncState];

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={syncNow}
      activeOpacity={0.7}
    >
      <Ionicons name={config.icon} size={18} color={config.color} />
      {pendingCount > 0 && (
        <View style={[styles.badge, { backgroundColor: config.color }]}>
          <Text style={styles.badgeText}>{pendingCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function SyncStatusBar() {
  const { syncState, pendingCount, syncNow } = useSync();
  const config = SYNC_CONFIG[syncState];

  if (syncState === "synced") return null;

  return (
    <TouchableOpacity
      style={[styles.statusBar, { backgroundColor: config.color + "20" }]}
      onPress={syncNow}
      activeOpacity={0.8}
    >
      <Ionicons name={config.icon} size={16} color={config.color} />
      <Text style={[styles.statusText, { color: config.color }]}>
        {config.label}
        {pendingCount > 0 && ` (${pendingCount} action${pendingCount > 1 ? "s" : ""})`}
      </Text>
      {syncState === "pending" && (
        <Text style={[styles.tapHint, { color: config.color }]}>
          Appuyer pour synchroniser
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    padding: Spacing.xs,
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: Colors.textInverse,
    fontSize: 9,
    fontWeight: "800",
  },
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: "600",
  },
  tapHint: {
    fontSize: FontSize.xs,
    marginLeft: Spacing.xs,
  },
});
