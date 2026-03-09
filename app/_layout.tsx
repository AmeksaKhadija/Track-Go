import React from "react";
import { View, StyleSheet } from "react-native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/context/AuthContext";
import { PackagesProvider } from "../src/context/PackagesContext";
import { SyncProvider } from "../src/context/SyncContext";
import { LockProvider } from "../src/context/LockContext";
import { SyncStatusBar } from "../src/components/SyncBadge";
import { LockScreen } from "../src/components/LockScreen";

export default function RootLayout() {
  return (
    <AuthProvider>
      <PackagesProvider>
        <SyncProvider>
          <LockProvider>
            <View style={styles.container}>
              <StatusBar style="light" />
              <SyncStatusBar />
              <Slot />
              <LockScreen />
            </View>
          </LockProvider>
        </SyncProvider>
      </PackagesProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
