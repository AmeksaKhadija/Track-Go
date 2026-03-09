import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import SignatureScreen from "react-native-signature-canvas";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePackages } from "../../src/context/PackagesContext";
import { useAuth } from "../../src/context/AuthContext";
import { pdfService } from "../../src/services/pdfGenerator";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";

export default function SignatureScreenPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPackageById } = usePackages();
  const { driver } = useAuth();
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const signatureRef = useRef<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  const pkg = getPackageById(id);

  function handleSignature(signature: string) {
    setSignatureData(signature);
  }

  function handleClear() {
    signatureRef.current?.clearSignature();
    setSignatureData(null);
  }

  async function handleGeneratePDF() {
    if (!pkg || !driver) return;

    setIsGenerating(true);
    try {
      await pdfService.shareDeliveryProof({
        pkg,
        driverName: driver.name,
        signatureBase64: signatureData ?? undefined,
      });
    } catch {
      Alert.alert("Erreur", "Impossible de générer le PDF.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleGenerateWithoutSignature() {
    if (!pkg || !driver) return;

    setIsGenerating(true);
    try {
      await pdfService.shareDeliveryProof({
        pkg,
        driverName: driver.name,
      });
    } catch {
      Alert.alert("Erreur", "Impossible de générer le PDF.");
    } finally {
      setIsGenerating(false);
    }
  }

  if (!pkg) {
    return (
      <View style={styles.centered}>
        <Text>Colis introuvable</Text>
      </View>
    );
  }

  const webStyle = `.m-signature-pad { box-shadow: none; border: none; }
    .m-signature-pad--body { border: 1px solid #E5E7EB; border-radius: 10px; }
    .m-signature-pad--footer { display: none; }
    body,html { width: 100%; height: 100%; }`;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="cube" size={20} color={Colors.primary} />
        <Text style={styles.headerText}>
          {pkg.trackingNumber} - {pkg.recipientName}
        </Text>
      </View>

      {/* Instructions */}
      <Text style={styles.instructions}>
        Demandez au destinataire de signer ci-dessous pour confirmer la
        réception du colis.
      </Text>

      {/* Signature Canvas */}
      <View style={styles.canvasContainer}>
        <Text style={styles.canvasLabel}>Signature du destinataire</Text>
        <View style={styles.canvasWrapper}>
          <SignatureScreen
            ref={signatureRef}
            onOK={handleSignature}
            onEnd={() => signatureRef.current?.readSignature()}
            webStyle={webStyle}
            backgroundColor="white"
            penColor="#1A1A2E"
          />
        </View>
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <Ionicons name="refresh" size={16} color={Colors.textSecondary} />
          <Text style={styles.clearText}>Effacer</Text>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.generateButton, isGenerating && styles.disabled]}
          onPress={handleGeneratePDF}
          disabled={isGenerating}
          activeOpacity={0.8}
        >
          {isGenerating ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons
                name="document-text"
                size={20}
                color={Colors.textInverse}
              />
              <Text style={styles.generateText}>
                Générer le bon de livraison
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.skipButton}
          onPress={handleGenerateWithoutSignature}
          disabled={isGenerating}
        >
          <Text style={styles.skipText}>Générer sans signature</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.md,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  headerText: {
    fontSize: FontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  instructions: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  canvasContainer: {
    flex: 1,
    marginBottom: Spacing.md,
  },
  canvasLabel: {
    fontSize: FontSize.sm,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  canvasWrapper: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  clearText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  actions: {
    gap: Spacing.sm,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
  },
  disabled: {
    opacity: 0.7,
  },
  generateText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: "700",
  },
  skipButton: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  skipText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textDecorationLine: "underline",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  cancelText: {
    color: Colors.textLight,
    fontSize: FontSize.md,
  },
});
