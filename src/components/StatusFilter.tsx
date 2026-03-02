import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Colors, Spacing, FontSize, BorderRadius } from "../constants/colors";
import type { PackageStatus } from "../types";

type FilterOption = PackageStatus | "all";

interface StatusFilterProps {
  selected: FilterOption;
  onSelect: (filter: FilterOption) => void;
  counts: Record<FilterOption, number>;
}

const FILTERS: { key: FilterOption; label: string; color: string }[] = [
  { key: "all", label: "Tous", color: Colors.primary },
  { key: "pending", label: "En attente", color: Colors.statusPending },
  { key: "delivered", label: "Livrés", color: Colors.statusDelivered },
  { key: "incident", label: "Incidents", color: Colors.statusIncident },
  { key: "failed", label: "Échoués", color: Colors.statusFailed },
];

export function StatusFilter({ selected, onSelect, counts }: StatusFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTERS.map((filter) => {
        const isSelected = selected === filter.key;
        return (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.chip,
              isSelected && { backgroundColor: filter.color },
            ]}
            onPress={() => onSelect(filter.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.chipText,
                isSelected && { color: Colors.textInverse },
              ]}
            >
              {filter.label}
            </Text>
            <View
              style={[
                styles.countBadge,
                isSelected && { backgroundColor: "rgba(255,255,255,0.3)" },
              ]}
            >
              <Text
                style={[
                  styles.countText,
                  isSelected && { color: Colors.textInverse },
                ]}
              >
                {counts[filter.key] ?? 0}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  countBadge: {
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: "center",
  },
  countText: {
    fontSize: FontSize.xs,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
});
