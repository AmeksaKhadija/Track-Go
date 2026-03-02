import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { usePackages } from "../../src/context/PackagesContext";
import { Colors, Spacing, FontSize, BorderRadius } from "../../src/constants/colors";
import type { IncidentType } from "../../src/types";

const INCIDENT_TYPES: { key: IncidentType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "absent", label: "Destinataire absent", icon: "person-remove-outline" },
  { key: "damaged", label: "Colis endommagé", icon: "cube-outline" },
  { key: "wrong_address", label: "Mauvaise adresse", icon: "location-outline" },
  { key: "refused", label: "Colis refusé", icon: "hand-left-outline" },
  { key: "other", label: "Autre problème", icon: "help-circle-outline" },
];

export default function IncidentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reportIncident, getPackageById } = usePackages();
  const router = useRouter();

  const pkg = getPackageById(id);

  const [selectedType, setSelectedType] = useState<IncidentType | null>(null);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function pickImage() {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    if (!selectedType) {
      Alert.alert("Erreur", "Veuillez sélectionner le type d'incident.");
      return;
    }
    if (!comment.trim()) {
      Alert.alert("Erreur", "Veuillez ajouter un commentaire.");
      return;
    }

    setIsSubmitting(true);
    try {
      await reportIncident(id, {
        type: selectedType,
        comment: comment.trim(),
        photo: photo ?? undefined,
        createdAt: new Date().toISOString(),
      });

      Alert.alert(
        "Incident signalé",
        "Le rapport d'incident a été enregistré avec succès.",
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
      Alert.alert("Erreur", "Impossible d'enregistrer l'incident.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!pkg) {
    return (
      <View style={styles.centered}>
        <Text>Colis introuvable</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {/* Package Info */}
        <View style={styles.packageInfo}>
          <Ionicons name="cube" size={20} color={Colors.primary} />
          <Text style={styles.packageText}>
            {pkg.trackingNumber} - {pkg.recipientName}
          </Text>
        </View>

        {/* Step 1: Type selection */}
        <View style={styles.section}>
          <Text style={styles.stepLabel}>1. Type d'incident</Text>
          <View style={styles.typeGrid}>
            {INCIDENT_TYPES.map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.typeCard,
                  selectedType === type.key && styles.typeCardSelected,
                ]}
                onPress={() => setSelectedType(type.key)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={type.icon}
                  size={28}
                  color={
                    selectedType === type.key
                      ? Colors.textInverse
                      : Colors.primary
                  }
                />
                <Text
                  style={[
                    styles.typeLabel,
                    selectedType === type.key && styles.typeLabelSelected,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Step 2: Comment */}
        <View style={styles.section}>
          <Text style={styles.stepLabel}>2. Commentaire</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Décrivez le problème rencontré..."
            placeholderTextColor={Colors.textLight}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Step 3: Photo */}
        <View style={styles.section}>
          <Text style={styles.stepLabel}>3. Photo (optionnel)</Text>

          {photo ? (
            <View style={styles.photoPreview}>
              <Image source={{ uri: photo }} style={styles.photo} />
              <TouchableOpacity
                style={styles.removePhoto}
                onPress={() => setPhoto(null)}
              >
                <Ionicons name="close-circle" size={28} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoButtons}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickImage}
              >
                <Ionicons name="camera-outline" size={24} color={Colors.primary} />
                <Text style={styles.photoButtonText}>Prendre photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickFromGallery}
              >
                <Ionicons name="images-outline" size={24} color={Colors.primary} />
                <Text style={styles.photoButtonText}>Galerie</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons name="send" size={20} color={Colors.textInverse} />
              <Text style={styles.submitText}>Envoyer le rapport</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  packageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  packageText: {
    fontSize: FontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  stepLabel: {
    fontSize: FontSize.lg,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  typeGrid: {
    gap: Spacing.sm,
  },
  typeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  typeCardSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeLabel: {
    fontSize: FontSize.md,
    fontWeight: "600",
    color: Colors.text,
  },
  typeLabelSelected: {
    color: Colors.textInverse,
  },
  commentInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
    minHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  photoButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  photoButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: "dashed",
  },
  photoButtonText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: "600",
  },
  photoPreview: {
    position: "relative",
  },
  photo: {
    width: "100%",
    height: 200,
    borderRadius: BorderRadius.md,
  },
  removePhoto: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    backgroundColor: Colors.danger,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  submitDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: "700",
  },
});
