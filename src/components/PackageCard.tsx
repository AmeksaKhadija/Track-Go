import React, { memo } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, FontSize, BorderRadius } from "../constants/colors";
import type { Package, PackageStatus } from "../types";

interface PackageCardProps {
  item: Package;
  onPress: (pkg: Package) => void;
}

const STATUS_CONFIG: Record<
  PackageStatus,
  { label: string; color: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  pending: { label: "En attente", color: Colors.statusPending, icon: "time-outline" },
  in_transit: { label: "En cours", color: Colors.statusInTransit, icon: "car-outline" },
  delivered: { label: "Livré", color: Colors.statusDelivered, icon: "checkmark-circle" },
  failed: { label: "Échoué", color: Colors.statusFailed, icon: "close-circle" },
  incident: { label: "Incident", color: Colors.statusIncident, icon: "warning" },
};

function PackageCardComponent({ item, onPress }: PackageCardProps) {
  const statusConfig = STATUS_CONFIG[item.status];

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.trackingRow}>
          <Ionicons name="cube-outline" size={18} color={Colors.primary} />
          <Text style={styles.trackingNumber}>{item.trackingNumber}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + "20" }]}>
          <Ionicons name={statusConfig.icon} size={14} color={statusConfig.color} />
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.recipientName}>{item.recipientName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.address} numberOfLines={1}>
            {item.address}, {item.city}
          </Text>
        </View>
        <View style={styles.footer}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} color={Colors.textLight} />
            <Text style={styles.deliveryWindow}>{item.deliveryWindow}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="scale-outline" size={14} color={Colors.textLight} />
            <Text style={styles.weight}>{item.weight} kg</Text>
          </View>
        </View>
      </View>

      <View style={[styles.orderIndicator, { backgroundColor: statusConfig.color }]}>
        <Text style={styles.orderText}>#{item.order}</Text>
      </View>
    </TouchableOpacity>
  );
}

export const PackageCard = memo(PackageCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
    position: "relative",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  trackingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  trackingNumber: {
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.primary,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: "600",
  },
  body: {
    gap: Spacing.xs,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  recipientName: {
    fontSize: FontSize.lg,
    fontWeight: "600",
    color: Colors.text,
  },
  address: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    flex: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.xs,
  },
  deliveryWindow: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
  weight: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
  },
  orderIndicator: {
    position: "absolute",
    top: 0,
    left: 0,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderBottomRightRadius: BorderRadius.sm,
  },
  orderText: {
    color: Colors.textInverse,
    fontSize: FontSize.xs,
    fontWeight: "700",
  },
});
