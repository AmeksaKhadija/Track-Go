import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePackages } from "../../src/context/PackagesContext";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";
import type { PackageStatus } from "../../src/types";

const STATUS_LABELS: Record<PackageStatus, string> = {
  pending: "En attente",
  in_transit: "En cours de livraison",
  delivered: "Livré",
  failed: "Livraison échouée",
  incident: "Incident signalé",
};

const STATUS_COLORS: Record<PackageStatus, string> = {
  pending: Colors.statusPending,
  in_transit: Colors.statusInTransit,
  delivered: Colors.statusDelivered,
  failed: Colors.statusFailed,
  incident: Colors.statusIncident,
};

export default function PackageDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPackageById } = usePackages();
  const router = useRouter();

  const pkg = getPackageById(id);

  if (!pkg) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={64} color={Colors.textLight} />
        <Text style={styles.notFoundText}>Colis introuvable</Text>
      </View>
    );
  }

  const statusColor = STATUS_COLORS[pkg.status];
  const canDeliver = pkg.status === "pending" || pkg.status === "in_transit";
  const canReport = pkg.status !== "delivered";

  function handleCall() {
    if (!pkg) return;
    Linking.openURL(`tel:${pkg.recipientPhone}`);
  }

  function handleNavigate() {
    if (!pkg) return;
    const { latitude, longitude } = pkg.coordinates;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    Linking.openURL(url);
  }

  function handleScan() {
    if (!pkg) return;
    router.push(`/package/scan?id=${pkg.id}&tracking=${pkg.trackingNumber}`);
  }

  function handleIncident() {
    if (!pkg) return;
    router.push(`/package/incident?id=${pkg.id}`);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: statusColor }]}>
        <Text style={styles.statusLabel}>{STATUS_LABELS[pkg.status]}</Text>
        <Text style={styles.trackingNumber}>{pkg.trackingNumber}</Text>
      </View>

      {/* Recipient Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Destinataire</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>{pkg.recipientName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>{pkg.recipientPhone}</Text>
            <TouchableOpacity onPress={handleCall} style={styles.actionIcon}>
              <Ionicons name="call" size={18} color={Colors.success} />
            </TouchableOpacity>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              {pkg.address}, {pkg.postalCode} {pkg.city}
            </Text>
          </View>
        </View>
      </View>

      {/* Package Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations colis</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>{pkg.description}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="scale-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>{pkg.weight} kg</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              Créneau : {pkg.deliveryWindow}
            </Text>
          </View>
        </View>
      </View>

      {/* Delivery Info (if delivered) */}
      {pkg.status === "delivered" && pkg.deliveredAt && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preuve de livraison</Text>
          <View style={[styles.infoCard, { borderLeftColor: Colors.success, borderLeftWidth: 3 }]}>
            <View style={styles.infoRow}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
              <Text style={styles.infoText}>
                Livré le {new Date(pkg.deliveredAt).toLocaleString("fr-FR")}
              </Text>
            </View>
            {pkg.deliveryLocation && (
              <View style={styles.infoRow}>
                <Ionicons name="navigate" size={20} color={Colors.success} />
                <Text style={styles.infoText}>
                  GPS : {pkg.deliveryLocation.latitude.toFixed(4)},{" "}
                  {pkg.deliveryLocation.longitude.toFixed(4)}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Incident Info */}
      {pkg.incidentReport && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rapport d'incident</Text>
          <View style={[styles.infoCard, { borderLeftColor: Colors.statusIncident, borderLeftWidth: 3 }]}>
            <View style={styles.infoRow}>
              <Ionicons name="warning" size={20} color={Colors.statusIncident} />
              <Text style={styles.infoText}>
                {pkg.incidentReport.type === "absent"
                  ? "Destinataire absent"
                  : pkg.incidentReport.type === "damaged"
                  ? "Colis endommagé"
                  : pkg.incidentReport.type === "wrong_address"
                  ? "Mauvaise adresse"
                  : pkg.incidentReport.type === "refused"
                  ? "Colis refusé"
                  : "Autre"}
              </Text>
            </View>
            <Text style={styles.commentText}>{pkg.incidentReport.comment}</Text>
            <Text style={styles.timestampText}>
              {new Date(pkg.incidentReport.createdAt).toLocaleString("fr-FR")}
            </Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={handleNavigate}
          activeOpacity={0.8}
        >
          <Ionicons name="navigate" size={20} color={Colors.textInverse} />
          <Text style={styles.navButtonText}>Itinéraire</Text>
        </TouchableOpacity>

        {canDeliver && (
          <TouchableOpacity
            style={styles.scanButton}
            onPress={handleScan}
            activeOpacity={0.8}
          >
            <Ionicons name="barcode-outline" size={20} color={Colors.textInverse} />
            <Text style={styles.scanButtonText}>Scanner & Livrer</Text>
          </TouchableOpacity>
        )}

        {canReport && (
          <TouchableOpacity
            style={styles.incidentButton}
            onPress={handleIncident}
            activeOpacity={0.8}
          >
            <Ionicons name="warning-outline" size={20} color={Colors.danger} />
            <Text style={styles.incidentButtonText}>Signaler incident</Text>
          </TouchableOpacity>
        )}

        {pkg.status === "delivered" && (
          <TouchableOpacity
            style={styles.pdfButton}
            onPress={() => router.push(`/package/signature?id=${pkg.id}`)}
            activeOpacity={0.8}
          >
            <Ionicons name="document-text-outline" size={20} color={Colors.primary} />
            <Text style={styles.pdfButtonText}>Générer bon de livraison (PDF)</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notFoundText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  statusBanner: {
    padding: Spacing.lg,
    alignItems: "center",
  },
  statusLabel: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  trackingNumber: {
    fontSize: FontSize.md,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: FontSize.md,
    color: Colors.text,
    flex: 1,
  },
  actionIcon: {
    padding: Spacing.xs,
  },
  commentText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    paddingLeft: 28,
    fontStyle: "italic",
  },
  timestampText: {
    fontSize: FontSize.sm,
    color: Colors.textLight,
    paddingLeft: 28,
  },
  actions: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    gap: Spacing.sm,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
  },
  navButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: "700",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
  },
  scanButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: "700",
  },
  incidentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  incidentButtonText: {
    color: Colors.danger,
    fontSize: FontSize.lg,
    fontWeight: "600",
  },
  pdfButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  pdfButtonText: {
    color: Colors.primary,
    fontSize: FontSize.lg,
    fontWeight: "600",
  },
});
