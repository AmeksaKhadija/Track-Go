import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Spacing, FontSize, BorderRadius } from "../constants/colors";

interface ProgressBarProps {
  progress: number;
  label?: string;
}

export function ProgressBar({ progress, label }: ProgressBarProps) {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.barBackground}>
        <View
          style={[
            styles.barFill,
            {
              width: `${Math.min(100, Math.max(0, progress))}%`,
              backgroundColor:
                progress >= 75
                  ? Colors.success
                  : progress >= 50
                  ? Colors.warning
                  : Colors.secondary,
            },
          ]}
        />
      </View>
      <Text style={styles.percentage}>{progress}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    minWidth: 70,
  },
  barBackground: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: BorderRadius.full,
  },
  percentage: {
    fontSize: FontSize.sm,
    fontWeight: "700",
    color: Colors.text,
    minWidth: 38,
    textAlign: "right",
  },
});
