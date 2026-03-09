import React from "react";
import { Stack } from "expo-router";
import { Colors } from "../../src/constants/colors";

export default function PackageLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.textInverse,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="[id]" options={{ title: "Détail du colis" }} />
      <Stack.Screen
        name="scan"
        options={{ title: "Scanner le colis", presentation: "modal" }}
      />
      <Stack.Screen
        name="incident"
        options={{ title: "Signaler un incident", presentation: "modal" }}
      />
      <Stack.Screen
        name="signature"
        options={{ title: "Bon de livraison", presentation: "modal" }}
      />
    </Stack>
  );
}
