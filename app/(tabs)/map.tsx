import React, { useMemo, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { usePackages } from "../../src/context/PackagesContext";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";
import type { PackageStatus } from "../../src/types";

const MARKER_COLORS: Record<PackageStatus, string> = {
  pending: Colors.statusPending,
  in_transit: Colors.statusInTransit,
  delivered: Colors.statusDelivered,
  failed: Colors.statusFailed,
  incident: Colors.statusIncident,
};

const CASABLANCA_REGION = {
  latitude: 33.5850,
  longitude: -7.6100,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};

export default function MapScreen() {
  const { packages } = usePackages();
  const router = useRouter();
  const mapRef = useRef<MapView>(null);

  const markers = useMemo(
    () =>
      packages.map((pkg) => ({
        ...pkg,
        color: MARKER_COLORS[pkg.status],
      })),
    [packages]
  );

  function fitToMarkers() {
    if (mapRef.current && markers.length > 0) {
      const coords = markers.map((m) => ({
        latitude: m.coordinates.latitude,
        longitude: m.coordinates.longitude,
      }));
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={CASABLANCA_REGION}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {markers.map((pkg) => (
          <Marker
            key={pkg.id}
            coordinate={pkg.coordinates}
            pinColor={pkg.color}
          >
            <Callout
              onPress={() => router.push(`/package/${pkg.id}`)}
              tooltip={false}
            >
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{pkg.recipientName}</Text>
                <Text style={styles.calloutAddress}>{pkg.address}</Text>
                <Text style={[styles.calloutStatus, { color: pkg.color }]}>
                  {pkg.trackingNumber}
                </Text>
                <Text style={styles.calloutHint}>Appuyer pour détails</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <TouchableOpacity style={styles.fitButton} onPress={fitToMarkers}>
        <Ionicons name="scan-outline" size={22} color={Colors.primary} />
      </TouchableOpacity>

      <View style={styles.legend}>
        {Object.entries(MARKER_COLORS).map(([status, color]) => (
          <View key={status} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: color }]} />
            <Text style={styles.legendText}>
              {status === "pending"
                ? "En attente"
                : status === "delivered"
                ? "Livré"
                : status === "incident"
                ? "Incident"
                : status === "failed"
                ? "Échoué"
                : "En cours"}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  callout: {
    width: 200,
    padding: Spacing.sm,
  },
  calloutTitle: {
    fontSize: FontSize.md,
    fontWeight: "700",
    color: Colors.text,
  },
  calloutAddress: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  calloutStatus: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    marginTop: 4,
  },
  calloutHint: {
    fontSize: FontSize.xs,
    color: Colors.textLight,
    marginTop: 4,
    fontStyle: "italic",
  },
  fitButton: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    backgroundColor: Colors.surface,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  legend: {
    position: "absolute",
    bottom: Spacing.md,
    left: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: 2,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});
