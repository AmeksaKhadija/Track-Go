import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePackages } from "../../src/context/PackagesContext";
import { useCurrentLocation } from "../../src/hooks/useLocation";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";

export default function ScanScreen() {
  const { id, tracking } = useLocalSearchParams<{
    id: string;
    tracking: string;
  }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { deliverPackage } = usePackages();
  const { location, refreshLocation } = useCurrentLocation();
  const router = useRouter();

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={64} color={Colors.textLight} />
        <Text style={styles.permissionTitle}>Accès caméra requis</Text>
        <Text style={styles.permissionText}>
          L'accès à la caméra est nécessaire pour scanner les codes-barres des
          colis.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Autoriser la caméra</Text>
        </TouchableOpacity>
      </View>
    );
  }

  async function handleBarCodeScanned({
    data,
  }: {
    type: string;
    data: string;
  }) {
    if (scanned || isProcessing) return;
    setScanned(true);

    // Verify scanned code matches the tracking number
    if (data !== tracking) {
      Alert.alert(
        "Code invalide",
        `Le code scanné (${data}) ne correspond pas au colis ${tracking}.\n\nVeuillez scanner le bon code-barres.`,
        [
          {
            text: "Réessayer",
            onPress: () => setScanned(false),
          },
        ]
      );
      return;
    }

    // Code matches - proceed with delivery
    setIsProcessing(true);
    try {
      await refreshLocation();
      const deliveryLocation = location ?? {
        latitude: 33.5731,
        longitude: -7.5898,
      };

      await deliverPackage(id, deliveryLocation);

      Alert.alert(
        "Livraison confirmée",
        `Le colis ${tracking} a été livré avec succès.\n\nPosition GPS enregistrée.`,
        [
          {
            text: "OK",
            onPress: () => {
              router.back();
              router.back();
            },
          },
        ]
      );
    } catch {
      Alert.alert("Erreur", "Impossible de confirmer la livraison.", [
        { text: "OK", onPress: () => setScanned(false) },
      ]);
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "ean13",
            "ean8",
            "code128",
            "code39",
            "code93",
          ],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Scanner le code-barres</Text>
            <Text style={styles.headerSubtitle}>
              Colis attendu : {tracking}
            </Text>
          </View>

          <View style={styles.scanArea}>
            <View style={styles.cornerTopLeft} />
            <View style={styles.cornerTopRight} />
            <View style={styles.cornerBottomLeft} />
            <View style={styles.cornerBottomRight} />

            {isProcessing && (
              <View style={styles.processingOverlay}>
                <ActivityIndicator size="large" color={Colors.textInverse} />
                <Text style={styles.processingText}>
                  Validation en cours...
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            {scanned && !isProcessing && (
              <TouchableOpacity
                style={styles.rescanButton}
                onPress={() => setScanned(false)}
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color={Colors.textInverse}
                />
                <Text style={styles.rescanText}>Scanner à nouveau</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: Spacing.xl,
  },
  permissionTitle: {
    fontSize: FontSize.xl,
    fontWeight: "700",
    color: Colors.text,
    marginTop: Spacing.md,
  },
  permissionText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  permissionButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: "700",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  header: {
    alignItems: "center",
    paddingTop: Spacing.xl,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: "700",
    color: Colors.textInverse,
  },
  headerSubtitle: {
    fontSize: FontSize.md,
    color: "rgba(255,255,255,0.8)",
    marginTop: Spacing.xs,
  },
  scanArea: {
    width: 260,
    height: 260,
    alignSelf: "center",
    position: "relative",
  },
  cornerTopLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: Colors.secondary,
  },
  cornerTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: Colors.secondary,
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: Colors.secondary,
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: Colors.secondary,
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  processingText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    marginTop: Spacing.sm,
  },
  footer: {
    alignItems: "center",
    gap: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  rescanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.secondary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  rescanText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: "600",
  },
  cancelButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  cancelText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: FontSize.md,
  },
});
