import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ListRenderItemInfo,
} from "react-native";
import { useRouter } from "expo-router";
import { usePackages } from "../../src/context/PackagesContext";
import { PackageCard } from "../../src/components/PackageCard";
import { StatsCard } from "../../src/components/StatsCard";
import { ProgressBar } from "../../src/components/ProgressBar";
import { StatusFilter } from "../../src/components/StatusFilter";
import { EmptyState } from "../../src/components/EmptyState";
import { Colors, Spacing, FontSize } from "../../src/constants/colors";
import type { Package, PackageStatus } from "../../src/types";

type FilterOption = PackageStatus | "all";

export default function DashboardScreen() {
  const { packages, stats, isLoading, refreshPackages } = usePackages();
  const [filter, setFilter] = useState<FilterOption>("all");
  const router = useRouter();

  const filteredPackages = useMemo(() => {
    if (filter === "all") return packages;
    return packages.filter((p) => p.status === filter);
  }, [packages, filter]);

  const filterCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      all: packages.length,
      pending: 0,
      in_transit: 0,
      delivered: 0,
      failed: 0,
      incident: 0,
    };
    packages.forEach((p) => {
      counts[p.status]++;
    });
    return counts;
  }, [packages]);

  const handlePackagePress = useCallback(
    (pkg: Package) => {
      router.push(`/package/${pkg.id}`);
    },
    [router]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Package>) => (
      <PackageCard item={item} onPress={handlePackagePress} />
    ),
    [handlePackagePress]
  );

  const keyExtractor = useCallback((item: Package) => item.id, []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: 140,
      offset: 140 * index,
      index,
    }),
    []
  );

  const ListHeader = useMemo(
    () => (
      <View>
        <View style={styles.statsRow}>
          <StatsCard
            icon="cube"
            label="Total"
            value={stats.total}
            color={Colors.primary}
          />
          <StatsCard
            icon="checkmark-circle"
            label="Livrés"
            value={stats.delivered}
            color={Colors.success}
          />
          <StatsCard
            icon="time"
            label="En attente"
            value={stats.pending}
            color={Colors.warning}
          />
          <StatsCard
            icon="warning"
            label="Incidents"
            value={stats.incidents}
            color={Colors.statusIncident}
          />
        </View>

        <View style={styles.progressContainer}>
          <ProgressBar
            progress={stats.progress}
            label="Progression"
          />
        </View>

        <StatusFilter
          selected={filter}
          onSelect={setFilter}
          counts={filterCounts}
        />

        <Text style={styles.sectionTitle}>
          Colis ({filteredPackages.length})
        </Text>
      </View>
    ),
    [stats, filter, filterCounts, filteredPackages.length]
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredPackages}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title="Aucun colis"
            message="Aucun colis ne correspond au filtre sélectionné."
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshPackages}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  progressContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xs,
  },
});
