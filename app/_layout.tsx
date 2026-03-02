import React from "react";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/context/AuthContext";
import { PackagesProvider } from "../src/context/PackagesContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <PackagesProvider>
        <StatusBar style="light" />
        <Slot />
      </PackagesProvider>
    </AuthProvider>
  );
}
